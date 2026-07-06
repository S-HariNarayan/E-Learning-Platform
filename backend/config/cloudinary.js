const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let folder = 'elearning/misc';
    let resource_type = 'auto';
    if (file.mimetype.startsWith('image')) folder = 'elearning/thumbnails';
    else if (file.mimetype === 'application/pdf') folder = 'elearning/notes';
    else if (file.mimetype.startsWith('video')) { folder = 'elearning/videos'; resource_type = 'video'; }
    return { folder, resource_type, allowed_formats: ['jpg','jpeg','png','pdf','mp4','webm'] };
  },
});

const localDiskStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name'
  ? multer({ storage })
  : multer({ storage: localDiskStorage });

module.exports = { upload, cloudinary };
