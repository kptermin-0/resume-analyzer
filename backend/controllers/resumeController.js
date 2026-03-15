import multer from 'multer';
import { PDFParse } from 'pdf-parse';
import fs from 'fs';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Resume from '../models/Resume.js';
import path from 'path';

// Configure multer for file uploads
const upload = multer({ dest: 'uploads/' });

// Helper function to extract text from PDF
const extractTextFromPDF = async (filePath) => {
  const dataBuffer = fs.readFileSync(filePath);
  const parser = new PDFParse({ data: dataBuffer });
  const result = await parser.getText();
  return result.text;
};

// Initialize Gemini
const initializeGemini = () => {
    if(!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is missing");
    }
    return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}


export const uploadResume = [
  upload.single('resume'),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
      }

      const filePath = req.file.path;
      const resumeText = await extractTextFromPDF(filePath);
      
      // Cleanup the uploaded file after reading
      fs.unlinkSync(filePath);

      const genAI = initializeGemini();
      // Try current Gemini model names (API deprecates old ones; try in order)
      // Start with gemini-2.5-flash since your rate-limit page shows quota for it
      const modelIds = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-pro'];
      let lastErr;
      let result;
      for (const modelId of modelIds) {
        try {
          const model = genAI.getGenerativeModel({ model: modelId });
          const prompt = `
        You are an expert ATS (Applicant Tracking System) and senior technical recruiter. 
        Analyze the following resume text and provide a structured JSON response.

        Requirements for your response:
        1. Return ONLY a valid JSON object. Do not use markdown backticks like \`\`\`json.
        2. The JSON object MUST have the following structure:
        {
          "score": <number between 0 and 100 representing overall ATS score>,
          "skillsDetected": [<array of strings containing detected hard and soft skills>],
          "missingSkills": [<array of strings containing relevant skills missing based on common tech industry requirements>],
          "suggestions": [<array of strings providing actionable feedback to improve the resume>]
        }

        Resume Text:
        ${resumeText}
      `;
          result = await model.generateContent(prompt);
          break;
        } catch (err) {
          lastErr = err;
          if (err.status === 404) continue;
          throw err;
        }
      }
      if (!result) throw lastErr;

      const response = await result.response;
      let aiText = response.text();

      // Clean up the text if Gemini adds markdown blocks
      if (aiText.includes('\`\`\`')) {
        aiText = aiText.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
      }

      const analysisRaw = JSON.parse(aiText);

      // Save to MongoDB
      const resumeData = await Resume.create({
        userId: req.user,
        score: analysisRaw.score || 0,
        skillsDetected: analysisRaw.skillsDetected || [],
        missingSkills: analysisRaw.missingSkills || [],
        suggestions: analysisRaw.suggestions || []
      });

      res.status(201).json(resumeData);
    } catch (error) {
      console.error('Error processing resume:', error);
      res.status(500).json({ message: 'Error processing resume', error: error.message });
    }
  }
];

export const getHistory = async (req, res) => {
  try {
    const history = await Resume.find({ userId: req.user }).sort({ createdAt: -1 });
    res.json(history);
  } catch (error) {
    console.error('Error fetching history:', error);
    res.status(500).json({ message: 'Error fetching resume history' });
  }
};
