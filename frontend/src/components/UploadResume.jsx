import { useState } from "react";
import axios from "axios";

function UploadResume() {
    const [file, setFile] = useState(null);
    const [text, setText] = useState("");

    const handleUpload = async () => {
        const formData = new FormData();
        formData.append("resume", file);

        const res = await axios.post(
            "http://localhost:5001/upload",
            formData
        );

        setText(res.data.text);
    };

    return (
        <div className="p-10">

            <h1 className="text-2xl font-bold mb-5">
                AI Resume Analyzer
            </h1>

            <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
            />

            <button
                onClick={handleUpload}
                className="bg-blue-500 text-white px-4 py-2 ml-3"
            >
                Analyze
            </button>

            <pre className="mt-5 whitespace-pre-wrap">
                {text}
            </pre>

        </div>
    );
}

export default UploadResume;