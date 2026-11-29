import { useEffect, useState } from 'react';
import { upload } from '@vercel/blob/client';
import type { Artist } from '../types/artist';
import type { PaintingPayload } from '../types/painting';

type PaintingFormProps = {
  artists: Artist[];
  onSubmit: (payload: PaintingPayload) => Promise<void>;
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export default function PaintingForm({ artists, onSubmit }: PaintingFormProps) {
  const [title, setTitle] = useState('');
  const [style, setStyle] = useState('');
  const [price, setPrice] = useState('');
  const [url, setUrl] = useState('');
  const [artistId, setArtistId] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [imageError, setImageError] = useState<string | null>(null);

  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl('');
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const selectImage = (file: File | undefined) => {
    setImageError(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setImageError('Choose an image file.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('Image must be 10 MB or smaller.');
      return;
    }
    setImageFile(file);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setImageError(null);

    if (!imageFile && !url.trim()) {
      setImageError('Choose a photo, take a photo, or enter an image URL.');
      return;
    }

    try {
      setUploading(true);
      let imageUrl = url.trim();

      if (imageFile) {
        const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, '-');
        const blob = await upload(`paintings/${Date.now()}-${safeName}`, imageFile, {
          access: 'public',
          handleUploadUrl: '/api/upload',
          onUploadProgress: ({ percentage }) => setUploadProgress(Math.round(percentage))
        });
        imageUrl = blob.url;
      }

      await onSubmit({
        title: title.trim(),
        style: style.trim(),
        price: Number(price),
        url: imageUrl,
        artist_id: Number(artistId)
      });

      setTitle('');
      setStyle('');
      setPrice('');
      setUrl('');
      setArtistId('');
      setImageFile(null);
      setUploadProgress(0);
    } catch (error) {
      setImageError(error instanceof Error ? error.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Add Painting</h2>
      <label>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>
      <label>
        Style
        <input value={style} onChange={(e) => setStyle(e.target.value)} required />
      </label>
      <label>
        Price
        <input value={price} onChange={(e) => setPrice(e.target.value)} type="number" min={0} step="0.01" required />
      </label>

      <fieldset className="image-source">
        <legend>Painting image</legend>
        <label>
          Photo Library or Files
          <input
            type="file"
            accept="image/*"
            onChange={(e) => selectImage(e.target.files?.[0])}
          />
        </label>
        <label>
          Take a Photo
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => selectImage(e.target.files?.[0])}
          />
        </label>
        <span className="image-or">or</span>
        <label>
          Image URL
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            type="url"
            placeholder="https://..."
            disabled={Boolean(imageFile)}
          />
        </label>
      </fieldset>

      {previewUrl && <img className="upload-preview" src={previewUrl} alt="Selected painting preview" />}
      {imageFile && <p className="upload-note">{imageFile.name}</p>}
      {uploading && <p className="upload-note">Uploading image… {uploadProgress}%</p>}
      {imageError && <p className="field-error">{imageError}</p>}

      <label>
        Artist
        <select value={artistId} onChange={(e) => setArtistId(e.target.value)} required>
          <option value="" disabled>
            Select an artist
          </option>
          {artists.map((artist) => (
            <option key={artist.id} value={artist.id}>
              {artist.name}
            </option>
          ))}
        </select>
      </label>
      <button type="submit" disabled={uploading}>
        {uploading ? 'Uploading…' : 'Create Painting'}
      </button>
    </form>
  );
}
