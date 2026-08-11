import { useState } from "react";
import * as XLSX from "xlsx";
import axios from "axios";

function App() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [recipients, setRecipients] = useState([]);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");

  // Backend URL
  // Local: http://localhost:5000
  // Vercel: use VITE_API_URL from Environment Variables
  const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

  // ==========================
  // IMPORT EXCEL
  // ==========================
  const handleFile = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target.result);

        const workbook = XLSX.read(data, {
          type: "array",
        });

        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        const rows = XLSX.utils.sheet_to_json(worksheet, {
          header: 1,
          defval: "",
        });

        // Read emails from Column A
        const emails = rows
          .map((row) => String(row[0]).trim())
          .filter((email) =>
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
          );

        // Remove duplicate emails
        const uniqueEmails = [...new Set(emails)];

        setRecipients(uniqueEmails);

        console.log("Recipients:", uniqueEmails);
        console.log("Total recipients:", uniqueEmails.length);

        if (uniqueEmails.length > 0) {
          setMessage(
            `✅ ${uniqueEmails.length} recipient(s) imported successfully.`
          );
        } else {
          setMessage("❌ No valid email addresses found.");
        }
      } catch (error) {
        console.error("Excel Error:", error);
        setMessage("❌ Unable to read Excel file.");
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // ==========================
  // SEND EMAIL
  // ==========================
  const handleSend = async () => {
    setMessage("");

    if (!subject.trim()) {
      setMessage("❌ Please enter email subject.");
      return;
    }

    if (!body.trim()) {
      setMessage("❌ Please enter email body.");
      return;
    }

    if (recipients.length === 0) {
      setMessage("❌ Please import an Excel file first.");
      return;
    }

    try {
      setSending(true);

      const sendData = {
        subject: subject.trim(),
        body: body.trim(),
        recipients: recipients,
      };

      console.log("Sending data:", sendData);
      console.log("Backend URL:", API_URL);

      const response = await axios.post(
        `${API_URL}/sendmail`,
        sendData
      );

      console.log("Backend Response:", response.data);

      setMessage(
        `✅ ${
          response.data.message || "Email sent successfully!"
        }`
      );

      // Clear form
      setSubject("");
      setBody("");
      setRecipients([]);
    } catch (error) {
      console.error("Send Error:", error);

      if (error.response) {
        setMessage(
          `❌ ${
            error.response.data.message ||
            "Email sending failed."
          }`
        );
      } else {
        setMessage(
          "❌ Backend server is not running or cannot be reached."
        );
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">

      {/* HEADER */}
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">

          <div className="flex items-center gap-3">

            <div className="w-11 h-11 bg-blue-600 rounded-xl flex items-center justify-center text-white text-xl">
              ✉
            </div>

            <div>
              <h1 className="text-xl font-bold text-gray-800">
                Bulk Mail
              </h1>

              <p className="text-xs text-gray-500">
                Email Management System
              </p>
            </div>

          </div>

          <button className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-50">
            Logout
          </button>

        </div>
      </header>

      {/* MAIN */}
      <main className="max-w-6xl mx-auto px-6 py-8">

        <div className="grid grid-cols-1 md:grid-cols-[190px_1fr] gap-6">

          {/* SIDEBAR */}
          <aside className="bg-white rounded-xl border shadow-sm p-4 h-fit">

            <p className="text-xs font-semibold text-gray-400 mb-3">
              MENU
            </p>

            <button className="w-full text-left px-3 py-2 rounded-lg bg-blue-50 text-blue-600 text-sm mb-2">
              ✉ Compose Mail
            </button>

            <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 text-sm mb-2">
              📋 Email History
            </button>

            <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 text-sm mb-2">
              👥 Contacts
            </button>

            <button className="w-full text-left px-3 py-2 rounded-lg text-gray-600 hover:bg-gray-50 text-sm">
              ⚙ Settings
            </button>

          </aside>

          {/* EMAIL FORM */}
          <section>

            <h2 className="text-2xl font-bold text-gray-800">
              Send Bulk Email
            </h2>

            <p className="text-sm text-gray-500 mt-1 mb-5">
              Send emails to multiple recipients quickly and easily.
            </p>

            <div className="bg-white border rounded-xl shadow-sm p-6">

              {/* SUBJECT */}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subject
              </label>

              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Enter email subject"
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 mb-5"
              />

              {/* BODY */}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Body
              </label>

              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your email message here..."
                rows={7}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none resize-none focus:ring-2 focus:ring-blue-500 mb-5"
              />

              {/* RECIPIENTS */}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Recipient Emails
              </label>

              <div className="border border-gray-300 rounded-lg p-4">

                <p className="text-sm text-gray-500 mb-4">
                  Upload an Excel file containing recipient email
                  addresses.
                </p>

                <div className="flex items-center gap-3">

                  <label className="cursor-pointer border border-blue-500 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50">
                    📁 Import Excel

                    <input
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleFile}
                      className="hidden"
                    />
                  </label>

                  <span className="bg-gray-50 px-4 py-2 rounded-lg text-sm text-gray-600">
                    👥 {recipients.length} Recipients
                  </span>

                </div>

              </div>

              {/* MESSAGE */}
              {message && (
                <div
                  className={`mt-5 px-4 py-3 rounded-lg text-sm ${
                    message.startsWith("✅")
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {message}
                </div>
              )}

              {/* SEND BUTTON */}
              <div className="flex justify-end mt-5">

                <button
                  onClick={handleSend}
                  disabled={sending}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-7 py-3 rounded-lg font-semibold shadow-sm"
                >
                  {sending
                    ? "📤 Sending..."
                    : "✈️ Send Email"}
                </button>

              </div>

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}

export default App;