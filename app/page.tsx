"use client";

import React, { useState, useRef, useEffect } from "react";
import { UploadCloud, FileImage, Loader2, CheckCircle2, AlertCircle, Receipt, Plus, Trash2 } from "lucide-react";

interface ReceiptData {
  id: string;
  merchantName: string;
  date: string;
  totalAmount: number | string;
  currency: string;
  imageUrl?: string;
  submittedAt: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [warningMsg, setWarningMsg] = useState<string | null>(null);
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    merchantName: "",
    date: "",
    totalAmount: "",
    currency: "",
  });

  const [savedReceipts, setSavedReceipts] = useState<ReceiptData[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load receipts on mount
  useEffect(() => {
    const stored = localStorage.getItem("receipts");
    if (stored) {
      try {
        setSavedReceipts(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse receipts from local storage");
      }
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setError(null);
      setIsSuccess(false);
      setFormData({
        merchantName: "",
        date: "",
        totalAmount: "",
        currency: "",
      });

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 1200;
          const MAX_HEIGHT = 1200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx?.drawImage(img, 0, 0, width, height);
          
          const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
          setBase64Image(dataUrl);
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(selected);
    }
  };

  const handleExtract = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setIsSuccess(false);

    try {
      const data = new FormData();
      data.append("receipt", file);

      const response = await fetch("/api/extract", {
        method: "POST",
        body: data,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to extract data");
      }

      const extractedData = await response.json();
      
      if (extractedData.isReceipt === false) {
        setWarningMsg("The uploaded photo does not appear to be a valid receipt. Please try another image.");
        setFormData({ merchantName: "", date: "", totalAmount: "", currency: "" });
        return;
      }

      setFormData({
        merchantName: extractedData.merchantName || "",
        date: extractedData.date || "",
        totalAmount: extractedData.totalAmount !== undefined ? String(extractedData.totalAmount) : "",
        currency: extractedData.currency || "",
      });
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.merchantName || !formData.totalAmount) {
      setError("Merchant Name and Total Amount are required.");
      return;
    }

    const newReceipt: ReceiptData = {
      id: crypto.randomUUID(),
      ...formData,
      imageUrl: base64Image || preview || undefined,
      submittedAt: new Date().toISOString(),
    };

    const updatedReceipts = [newReceipt, ...savedReceipts];
    setSavedReceipts(updatedReceipts);
    localStorage.setItem("receipts", JSON.stringify(updatedReceipts));
    
    setIsSuccess(true);
    
    // Clear immediately
    setFile(null);
    setPreview(null);
    setBase64Image(null);
    setFormData({ merchantName: "", date: "", totalAmount: "", currency: "" });
    
    // Hide success message after delay
    setTimeout(() => {
        setIsSuccess(false);
    }, 3000);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const resetUpload = () => {
    setFile(null);
    setPreview(null);
    setBase64Image(null);
    setFormData({ merchantName: "", date: "", totalAmount: "", currency: "" });
    setError(null);
    setIsSuccess(false);
  };

  const handleDeleteReceipt = (id: string) => {
    const updatedReceipts = savedReceipts.filter(receipt => receipt.id !== id);
    setSavedReceipts(updatedReceipts);
    localStorage.setItem("receipts", JSON.stringify(updatedReceipts));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 text-slate-800 font-sans p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-12">
        
        {/* Header */}
        <header className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm mb-2">
            <Receipt className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
            Receipt <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-pink-500">AutoFill</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Upload a receipt and let AI extract the details instantly. Save time, eliminate manual entry.
          </p>
        </header>

        {/* Main Content */}
        <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left Column: Upload & Preview */}
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-xl shadow-indigo-100/50 border border-white/50">
            <h2 className="text-2xl font-bold mb-6 text-slate-800">1. Upload Image</h2>
            
            {!preview ? (
              <div 
                onClick={triggerFileInput}
                className="border-2 border-dashed border-indigo-200 rounded-2xl p-12 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 transition-all group flex flex-col items-center justify-center min-h-[300px]"
              >
                <input 
                  type="file" 
                  className="hidden" 
                  ref={fileInputRef} 
                  onChange={handleFileSelect} 
                  accept="image/*"
                />
                <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-semibold text-slate-700 mb-2">Click to upload</h3>
                <p className="text-slate-500 text-sm">PNG, JPG or WEBP (max. 5MB)</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="relative rounded-2xl overflow-hidden shadow-inner border border-slate-100 bg-slate-50 group">
                  <img src={preview} alt="Receipt Preview" className="w-full h-auto max-h-[400px] object-contain" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button 
                      onClick={triggerFileInput}
                      className="bg-white text-slate-800 px-4 py-2 rounded-lg font-medium shadow-lg hover:bg-indigo-50 transition-colors"
                    >
                      Change Image
                    </button>
                    <input 
                      type="file" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileSelect} 
                      accept="image/*"
                    />
                  </div>
                </div>
                
                <button
                  onClick={handleExtract}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-indigo-200 disabled:opacity-70 transition-all flex items-center justify-center gap-2 group"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Extracting...
                    </>
                  ) : (
                    <>
                      <FileImage className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      Extract Data with AI
                    </>
                  )}
                </button>

                {error && (
                  <div className="p-4 bg-red-50 text-red-600 border border-red-100 rounded-xl flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-medium">{error}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Form */}
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 shadow-xl shadow-purple-100/50 border border-white/50">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800">2. Verify & Save</h2>
              {isSuccess && (
                <span className="inline-flex items-center gap-1 text-sm font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                  <CheckCircle2 className="w-4 h-4" /> Saved!
                </span>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-600 ml-1">Merchant Name</label>
                <input
                  type="text"
                  name="merchantName"
                  value={formData.merchantName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none"
                  placeholder="e.g. Starbucks"
                />
              </div>
              
              <div className="space-y-1">
                <label className="text-sm font-semibold text-slate-600 ml-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600 ml-1">Total Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    name="totalAmount"
                    value={formData.totalAmount}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none"
                    placeholder="0.00"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-semibold text-slate-600 ml-1">Currency</label>
                  <input
                    type="text"
                    name="currency"
                    value={formData.currency}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none uppercase"
                    placeholder="USD"
                    maxLength={3}
                  />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  type="button"
                  onClick={resetUpload}
                  className="flex-1 bg-white border border-slate-200 text-slate-600 font-bold py-4 px-6 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
                >
                  Clear Form
                </button>
                <button
                  type="submit"
                  disabled={!formData.merchantName || isLoading || !file}
                  className="flex-[2] bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 px-6 rounded-xl shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Save Receipt
                </button>
              </div>
            </form>
          </div>
        </main>

        {/* Saved Receipts Section */}
        {savedReceipts.length > 0 && (
          <section className="pt-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
              <Receipt className="w-6 h-6 text-indigo-500" />
              Recent Receipts
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedReceipts.map((receipt) => (
                <div key={receipt.id} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Receipt className="w-16 h-16" />
                  </div>
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900">{receipt.merchantName || 'Unknown Merchant'}</h3>
                        <p className="text-sm text-slate-500">{receipt.date || 'No Date'}</p>
                      </div>
                      <div className="text-right flex flex-col items-end gap-2">
                        <p className="font-extrabold text-xl text-indigo-600">
                          {receipt.currency} {receipt.totalAmount}
                        </p>
                        <button 
                          onClick={() => handleDeleteReceipt(receipt.id)}
                          className="text-red-400 hover:text-red-600 transition-colors p-1"
                          title="Delete Receipt"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    {receipt.imageUrl && (
                      <div className="mt-4 pt-4 border-t border-slate-100">
                        <img 
                          src={receipt.imageUrl} 
                          alt="Receipt Image" 
                          className="w-full h-auto object-contain rounded-lg border border-slate-100 max-h-64 cursor-zoom-in hover:opacity-90 transition-opacity"
                          onClick={() => setZoomedImage(receipt.imageUrl!)}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </div>

      {/* Warning Modal */}
      {warningMsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border border-slate-100 transform transition-all">
            <div className="flex items-center justify-center w-16 h-16 bg-red-100 text-red-600 rounded-full mx-auto mb-6">
              <AlertCircle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold text-center text-slate-900 mb-2">Invalid Image</h3>
            <p className="text-center text-slate-600 mb-8">{warningMsg}</p>
            <button
              onClick={() => setWarningMsg(null)}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-xl transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Zoom Modal */}
      {zoomedImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm cursor-zoom-out"
          onClick={() => setZoomedImage(null)}
        >
          <img 
            src={zoomedImage} 
            alt="Zoomed Receipt" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
