import { useState } from "react";

export default function CapsuleCard() {
  const [capsule, setCapsule] = useState("");
  const [loading, setLoading] = useState(false);

  const generateCapsule = async () => {
    setLoading(true);

    const prompt = `
Create a daily knowledge capsule.
Topic: Machine Learning
Level: Beginner
Time: 5 minutes
Include:
- Simple explanation
- One real-life example
- One interview tip
`;

    const response = await fetch(
      "https://api-inference.huggingface.co/models/google/flan-t5-large",
      {
        method: "POST",
        headers: {
          "Authorization": "Bearer YOUR_HUGGINGFACE_API_KEY",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inputs: prompt })
      }
    );

    const data = await response.json();
    setCapsule(data[0]?.generated_text || "No response");
    setLoading(false);
  };

  return (
    <div style={{
      marginTop: "20px",
      padding: "16px",
      border: "1px solid #ccc",
      borderRadius: "8px",
      maxWidth: "600px"
    }}>
      <h3>Today's Capsule</h3>

      {loading ? <p>Generating capsule...</p> : <p>{capsule}</p>}

      <button onClick={generateCapsule}>
        Generate Capsule
      </button>
    </div>
  );
}
