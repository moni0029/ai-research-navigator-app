import pymupdf


MAX_PDF_SIZE = 10 * 1024 * 1024  # 10 MB
MAX_PDF_PAGES = 40


def extract_pdf_pages(pdf_bytes: bytes) -> list[dict]:
    """
    Extract text from a PDF while preserving page numbers.

    Returns:
        [
            {"page": 1, "text": "..."},
            {"page": 2, "text": "..."}
        ]
    """

    if not pdf_bytes:
        raise ValueError("The uploaded PDF is empty.")

    if len(pdf_bytes) > MAX_PDF_SIZE:
        raise ValueError(
            "PDF is too large. Please upload a PDF smaller than 10 MB."
        )

    try:
        with pymupdf.open(
            stream=pdf_bytes,
            filetype="pdf"
        ) as document:

            if document.is_encrypted:
                raise ValueError(
                    "Password-protected PDFs are not supported."
                )

            if len(document) == 0:
                raise ValueError("The PDF contains no pages.")

            if len(document) > MAX_PDF_PAGES:
                raise ValueError(
                    f"The PDF has {len(document)} pages. "
                    f"Please upload a PDF with no more than "
                    f"{MAX_PDF_PAGES} pages for this version."
                )

            extracted_pages = []

            for page_number, page in enumerate(document, start=1):
                page_text = page.get_text(
                    "text",
                    sort=True
                ).strip()

                if page_text:
                    extracted_pages.append({
                        "page": page_number,
                        "text": page_text
                    })

            if not extracted_pages:
                raise ValueError(
                    "No selectable text was found. "
                    "This may be a scanned PDF that requires OCR."
                )

            return extracted_pages

    except ValueError:
        raise

    except Exception as exc:
        raise ValueError(
            "Could not read this PDF. "
            "Please upload a valid, readable PDF file."
        ) from exc