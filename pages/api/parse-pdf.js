import formidable from 'formidable'
import fs from 'fs'
import pdfParse from 'pdf-parse'
import Tesseract from 'tesseract.js'

export const config = {
  api: {
    bodyParser: false,
  },
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const form = formidable({
    maxFileSize: 10 * 1024 * 1024, // 10MB
  })

  try {
    const [fields, files] = await form.parse(req)
    const file = files.pdf?.[0]
    
    if (!file) {
      return res.status(400).json({ error: 'No PDF file provided' })
    }

    // Try text extraction first
    const dataBuffer = fs.readFileSync(file.filepath)
    const pdfData = await pdfParse(dataBuffer)
    
    let text = pdfData.text
    
    // If text extraction yields little content, use OCR
    if (text.trim().length < 100) {
      // Convert PDF to images and run OCR
      // This requires additional libraries like pdf-poppler or pdf2pic
      // Then use Tesseract.js for OCR
    }
    
    // Parse text into structured format
    const parsedData = parseLinkedInText(text)
    
    // Clean up uploaded file
    fs.unlinkSync(file.filepath)
    
    return res.status(200).json(parsedData)
  } catch (error) {
    console.error('Error parsing PDF:', error)
    return res.status(500).json({ error: 'Failed to parse PDF' })
  }
}
const handleFileUpload = async (file) => {
    setParsingStatus('Uploading and parsing PDF...')
    
    const formData = new FormData()
    formData.append('pdf', file)
    
    try {
      const response = await fetch('/api/parse-pdf', {
        method: 'POST',
        body: formData,
      })
      
      const parsedData = await response.json()
      setProfileData(parsedData)
      setSectionOrder(parsedData.sections.map(s => s.id))
    } catch (error) {
      console.error('Error:', error)
      // Fallback to mock data
      const parsedData = mockParsePDF(file)
      setProfileData(parsedData)
      setSectionOrder(parsedData.sections.map(s => s.id))
    } finally {
      setParsingStatus(null)
    }
  }