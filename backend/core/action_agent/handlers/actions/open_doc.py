from typing import Dict, Any
import io
import base64

def open_doc_handler(pdf_pages: list) -> Dict[str, Any]:
    if not pdf_pages:
         return {
            "action": "open_doc",
            "status": "error",
            "details": "No pages to display."
        }
        
    try:
        # Only process the first page
        first_page = pdf_pages[0]
        
        # Convert PIL Image to Bytes
        img_byte_arr = io.BytesIO()
        first_page.save(img_byte_arr, format='JPEG')
        img_byte_arr = img_byte_arr.getvalue()
        
        # Encode to Base64
        base64_encoded = base64.b64encode(img_byte_arr).decode('utf-8')
            
        return {
            "action": "open_doc",
            "status": "success",
            "details": "Opened first page.",
            "images": [base64_encoded] # Only the first image
        }
    except Exception as e:
         return {
            "action": "open_doc",
            "status": "error",
            "details": f"Failed to process images: {str(e)}"
        }