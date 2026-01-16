// OpenCV.js image processing utilities

declare global {
  interface Window {
    cv: any;
  }
}

export interface ProcessingResult {
  pixelArea: number;
  imageWidth: number;
  imageHeight: number;
}

/**
 * Wait for OpenCV.js to load
 */
export function waitForOpenCV(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && window.cv && window.cv.Mat) {
      resolve();
      return;
    }

    const checkInterval = setInterval(() => {
      if (typeof window !== 'undefined' && window.cv && window.cv.Mat) {
        clearInterval(checkInterval);
        resolve();
      }
    }, 100);

    // Timeout after 30 seconds
    setTimeout(() => {
      clearInterval(checkInterval);
      reject(new Error('OpenCV.js failed to load'));
    }, 30000);
  });
}

/**
 * Process image using OpenCV.js with HSV Color Segmentation
 */
export async function processOilSpillImage(
  imageElement: HTMLImageElement
): Promise<ProcessingResult> {
  await waitForOpenCV();

  const cv = window.cv;
  
  // Create canvas to draw image
  const canvas = document.createElement('canvas');
  canvas.width = imageElement.width;
  canvas.height = imageElement.height;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) {
    throw new Error('Failed to get canvas context');
  }

  ctx.drawImage(imageElement, 0, 0);

  // Read image into OpenCV Mat
  const src = cv.imread(canvas);
  const dst = new cv.Mat();

  try {
    // Convert to HSV color space for better oil detection
    cv.cvtColor(src, dst, cv.COLOR_RGBA2RGB);
    const hsv = new cv.Mat();
    cv.cvtColor(dst, hsv, cv.COLOR_RGB2HSV);

    // Define range for dark colors (oil typically appears dark)
    // HSV range for dark/brownish colors
    const lowerBound = new cv.Mat(hsv.rows, hsv.cols, hsv.type(), [0, 0, 0, 0]);
    const upperBound = new cv.Mat(hsv.rows, hsv.cols, hsv.type(), [180, 255, 100, 255]);

    // Create mask for oil spill
    const mask = new cv.Mat();
    cv.inRange(hsv, lowerBound, upperBound, mask);

    // Apply morphological operations to remove noise
    const kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(5, 5));
    cv.morphologyEx(mask, mask, cv.MORPH_CLOSE, kernel);
    cv.morphologyEx(mask, mask, cv.MORPH_OPEN, kernel);

    // Find contours
    const contours = new cv.MatVector();
    const hierarchy = new cv.Mat();
    cv.findContours(mask, contours, hierarchy, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

    // Calculate total area
    let totalArea = 0;
    for (let i = 0; i < contours.size(); i++) {
      const contour = contours.get(i);
      const area = cv.contourArea(contour);
      
      // Filter out very small contours (noise)
      if (area > 100) {
        totalArea += area;
      }
    }

    // Clean up
    hsv.delete();
    lowerBound.delete();
    upperBound.delete();
    mask.delete();
    kernel.delete();
    contours.delete();
    hierarchy.delete();
    dst.delete();
    src.delete();

    return {
      pixelArea: totalArea,
      imageWidth: imageElement.width,
      imageHeight: imageElement.height,
    };
  } catch (error) {
    // Clean up on error
    dst.delete();
    src.delete();
    throw error;
  }
}

/**
 * Calculate GSD (Ground Sample Distance)
 */
export function calculateGSD(
  droneHeight: number,
  sensorWidth: number,
  focalLength: number,
  imageWidth: number
): number {
  // GSD = (sensor width × drone height) / (focal length × image width)
  // Result in meters per pixel
  return (sensorWidth * droneHeight) / (focalLength * imageWidth) / 1000;
}

/**
 * Calculate real area from pixel area and GSD
 */
export function calculateRealArea(pixelArea: number, gsd: number): number {
  return pixelArea * (gsd * gsd);
}

/**
 * Calculate volume from area and depth
 */
export function calculateVolume(area: number, depth: number): number {
  return area * depth;
}

/**
 * Calculate mass from volume and density
 */
export function calculateMass(volume: number, density: number): number {
  return volume * density;
}

/**
 * Calculate tons from mass
 */
export function calculateTons(mass: number): number {
  return mass / 1000;
}
