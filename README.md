# Brgy Data Management (Standalone Web App)

This is a standalone barangay data management web app (no server). It lets you:

- Edit a barangay “profile” (grouped sections)
- Autosave data in your browser (`localStorage`)
- Preview the profile on-screen
- Export the barangay profile to PDF
- Export/Import your data as JSON (backup/restore)
- Export a PDF that lists the app features and how to use it

## Run

1. Open `index.html` in a modern browser (Chrome/Edge/Firefox).
2. Fill in the fields under **Profile Editor**.
3. Click **Export Profile PDF** to generate the PDF report.

## Notes

- If you clear browser storage, your data may be removed. Use **Import/Export (JSON)** to back up your profile.
- PDF generation uses `jsPDF` from a CDN.

