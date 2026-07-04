import React, { useState, useEffect } from "react";
import { Key, Eye, EyeOff, CheckCircle, Database } from "lucide-react";

interface ApiSettingsProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  hasDbConnection: boolean;
}

export const ApiSettings: React.FC<ApiSettingsProps> = ({
  apiKey,
  setApiKey,
  hasDbConnection,
}) => {
  const [keyInput, setKeyInput] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setKeyInput(apiKey);
  }, [apiKey]);

  const handleSave = () => {
    localStorage.setItem("cooktodo_gemini_key", keyInput.trim());
    setApiKey(keyInput.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="glass-panel p-4 mb-4">
      <div className="flex items-center gap-2 mb-3">
        <Key className="w-5 h-5 text-indigo-400" />
        <h3 className="font-semibold text-sm tracking-wide text-gray-200">
          API CONFIGURATION
        </h3>
      </div>
      
      <p className="text-xs text-gray-400 mb-3">
        Paste your Google Gemini API key below. It is stored locally in your browser.
      </p>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <input
            type={showKey ? "text" : "password"}
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="AI Studio API Key..."
            className="w-full text-xs pr-10"
            style={{ padding: "8px 36px 8px 12px" }}
          />
          <button
            type="button"
            onClick={() => setShowKey(!showKey)}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200 bg-transparent border-none p-0 cursor-pointer"
          >
            {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <button
          onClick={handleSave}
          className="btn-primary text-xs"
          style={{ padding: "8px 14px" }}
        >
          Save
        </button>
      </div>

      {saved && (
        <div className="flex items-center gap-1 mt-2 text-emerald-400 text-xs font-medium">
          <CheckCircle className="w-3 h-3" /> Key saved to browser
        </div>
      )}

      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-800 text-xs">
        <Database className="w-3.5 h-3.5 text-teal-400" />
        <span className="text-gray-400">Database Status:</span>
        <span className={hasDbConnection ? "text-teal-400 font-semibold" : "text-gray-500"}>
          {hasDbConnection ? "Connected (Neon / SQLite)" : "Offline"}
        </span>
      </div>
    </div>
  );
};
