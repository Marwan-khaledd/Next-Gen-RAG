"use client";
import { useState, useRef } from "react";

export default function Home() {
  const [messages, setMessages] = useState<{ role: string; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [pdfStatus, setPdfStatus] = useState("");
  
  // إعدادات التسجيل الصوتي
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // 1. دالة رفع ملف الـ PDF
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    setPdfStatus("Uploading & Processing...");
    
    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    try {
      const res = await fetch("http://localhost:8000/upload-pdf", {
        method: "POST",
        body: formData,
      });
      if (res.ok) setPdfStatus("✅ PDF Ready! Ask away.");
      else setPdfStatus("❌ Error Uploading");
    } catch (err) {
      console.error(err);
      setPdfStatus("❌ Error Connecting to Backend");
    }
  };

  // 2. دالة الشات
  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    
    // أضف رسالة المستخدم للشاشة فوراً
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMsg }),
      });
      const data = await res.json();
      
      // أضف رد الذكاء الاصطناعي
      setMessages((prev) => [...prev, { role: "ai", content: data.response }]);
    } catch (error) {
      setMessages((prev) => [...prev, { role: "ai", content: "Error: Is the backend running?" }]);
    }
    setLoading(false);
  };

  // 3. دوال تسجيل الصوت (Whisper)
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
        await sendAudioToWhisper(audioBlob);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("Microphone access denied. Please allow permission.");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const sendAudioToWhisper = async (audioBlob: Blob) => {
    setLoading(true);
    const formData = new FormData();
    formData.append("file", audioBlob, "recording.wav");

    try {
      const res = await fetch("http://localhost:8000/whisper", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      setInput(data.text); // حط الكلام في خانة الكتابة
    } catch (err) {
      console.error(err);
      alert("Error processing audio");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 font-sans text-gray-800">
      <h1 className="text-3xl font-bold mb-6 text-blue-600">🧠 AI Study Assistant</h1>

      {/* منطقة رفع الملف */}
      <div className="w-full max-w-2xl bg-white p-4 rounded-xl shadow-sm mb-4 border border-gray-200">
        <label className="block mb-2 font-semibold">Step 1: Upload PDF</label>
        <div className="flex items-center justify-between">
            <input 
                type="file" 
                accept=".pdf" 
                onChange={handleFileUpload} 
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" 
            />
            <span className="font-bold text-sm whitespace-nowrap ml-2 text-green-600">{pdfStatus}</span>
        </div>
      </div>

      {/* منطقة الشات */}
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-md border border-gray-200 flex flex-col h-[500px]">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-400 mt-20">
              <p>No messages yet.</p>
              <p className="text-sm">Upload a PDF, then ask questions!</p>
            </div>
          )}
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] p-3 rounded-lg ${msg.role === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"}`}>
                <strong>{msg.role === "user" ? "You" : "AI"}:</strong> {msg.content}
              </div>
            </div>
          ))}
          {loading && <p className="text-center text-gray-500 animate-pulse text-sm">Thinking / Processing Audio...</p>}
        </div>

        {/* منطقة الكتابة والأزرار */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 rounded-b-xl flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type your question..."
            className="flex-1 p-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          
          {/* زر الميكروفون */}
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-3 rounded-full transition-all ${isRecording ? "bg-red-500 text-white animate-pulse shadow-lg" : "bg-white text-gray-600 border border-gray-300 hover:bg-gray-100"}`}
            title="Record Audio"
          >
            {isRecording ? "⏹" : "🎤"}
          </button>

          {/* زر الإرسال */}
          <button 
            onClick={sendMessage} 
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:bg-blue-300"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}