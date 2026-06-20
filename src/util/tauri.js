import { readBinaryFile } from '@tauri-apps/api/fs';

// Cache for blob URLs to avoid re-reading files
const blobCache = new Map();

// Convert file path to a displayable URL
// In dev mode, reads file as binary and creates blob URL
// In production, uses asset:// protocol
export const getImageUrl = async (filePath) => {
  if (!filePath) return '';
  
  // Check cache first
  if (blobCache.has(filePath)) {
    return blobCache.get(filePath);
  }

  try {
    // Read file as binary
    const fileData = await readBinaryFile(filePath);
    
    // Determine MIME type from extension
    const ext = filePath.toLowerCase().split('.').pop();
    const mimeType = {
      'png': 'image/png',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'gif': 'image/gif',
      'webp': 'image/webp'
    }[ext] || 'image/png';
    
    // Create blob and blob URL
    const blob = new Blob([fileData], { type: mimeType });
    const blobUrl = URL.createObjectURL(blob);
    
    // Cache it
    blobCache.set(filePath, blobUrl);
    
    return blobUrl;
  } catch (e) {
    console.error(`Failed to load image: ${filePath}`, e);
    return '';
  }
};

// Preload an image URL (useful for background-image style binding)
export const preloadImageUrl = (filePath) => {
  getImageUrl(filePath).catch(e => console.error(`Failed to preload image: ${filePath}`, e));
};
