const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadAudio = async (audioBase64, fileName) => {
  try {
    console.log('[v0] Uploading audio file to Cloudinary');
    
    const result = await cloudinary.uploader.upload(
      `data:audio/mp3;base64,${audioBase64}`,
      {
        resource_type: 'auto',
        public_id: fileName,
        folder: 'secureshake/alerts',
        quality: 'auto'
      }
    );

    console.log(`[v0] Audio uploaded successfully. URL: ${result.secure_url}`);
    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
      duration: result.duration
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  uploadAudio
};
