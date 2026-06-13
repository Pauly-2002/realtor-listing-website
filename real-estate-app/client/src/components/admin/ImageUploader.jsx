import { useState, useCallback } from 'react'
import { Upload, X, Image as ImageIcon, Loader } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import toast from 'react-hot-toast'

export default function ImageUploader({ images = [], onChange }) {
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const uploadFile = async (file) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Only image files are allowed')
      return null
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB')
      return null
    }
    const ext = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error } = await supabase.storage
      .from('listing-images')
      .upload(fileName, file, { cacheControl: '3600', upsert: false })
    if (error) throw error
    const { data: { publicUrl } } = supabase.storage.from('listing-images').getPublicUrl(fileName)
    return publicUrl
  }

  const handleFiles = useCallback(async (files) => {
    const fileArr = Array.from(files).slice(0, 10 - images.length)
    if (!fileArr.length) return
    setUploading(true)
    try {
      const urls = await Promise.all(fileArr.map(uploadFile))
      const valid = urls.filter(Boolean)
      if (valid.length) {
        onChange([...images, ...valid])
        toast.success(`${valid.length} image${valid.length > 1 ? 's' : ''} uploaded`)
      }
    } catch (err) {
      toast.error('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
    }
  }, [images, onChange])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }

  const removeImage = (idx) => {
    onChange(images.filter((_, i) => i !== idx))
  }

  const moveImage = (idx, direction) => {
    const newArr = [...images]
    const target = idx + direction
    if (target < 0 || target >= newArr.length) return
    ;[newArr[idx], newArr[target]] = [newArr[target], newArr[idx]]
    onChange(newArr)
  }

  return (
    <div>
      {/* Drop zone */}
      <label
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-3 h-40 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
          dragOver ? 'border-primary bg-primary-light' : 'border-gray-300 hover:border-primary hover:bg-gray-50'
        } ${uploading ? 'pointer-events-none opacity-60' : ''}`}
      >
        <input
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={e => handleFiles(e.target.files)}
          disabled={uploading || images.length >= 10}
        />
        {uploading ? (
          <>
            <Loader size={32} className="text-primary animate-spin" />
            <p className="text-sm font-semibold text-gray-500">Uploading...</p>
          </>
        ) : (
          <>
            <Upload size={32} className={dragOver ? 'text-primary' : 'text-gray-400'} />
            <div className="text-center">
              <p className="text-sm font-semibold text-gray-700">
                Drop images here or <span className="text-primary">browse</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to 5MB each • Max 10 images</p>
            </div>
          </>
        )}
      </label>

      {/* Preview grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mt-4">
          {images.map((url, idx) => (
            <div key={idx} className="relative group rounded-xl overflow-hidden aspect-square bg-gray-100">
              <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <div className="absolute top-1 left-1 bg-primary text-white text-xs font-bold px-1.5 py-0.5 rounded-md">
                  Main
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button onClick={() => moveImage(idx, -1)} disabled={idx === 0}
                  className="p-1 bg-white/80 rounded text-xs disabled:opacity-30 hover:bg-white">←</button>
                <button onClick={() => removeImage(idx)}
                  className="p-1 bg-red-500 text-white rounded hover:bg-red-600">
                  <X size={12} />
                </button>
                <button onClick={() => moveImage(idx, 1)} disabled={idx === images.length - 1}
                  className="p-1 bg-white/80 rounded text-xs disabled:opacity-30 hover:bg-white">→</button>
              </div>
            </div>
          ))}
          {images.length < 10 && (
            <label className="flex flex-col items-center justify-center aspect-square rounded-xl border-2 border-dashed border-gray-200 cursor-pointer hover:border-primary hover:bg-gray-50 transition-colors">
              <input type="file" accept="image/*" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />
              <ImageIcon size={24} className="text-gray-300 mb-1" />
              <span className="text-xs text-gray-400">Add more</span>
            </label>
          )}
        </div>
      )}
    </div>
  )
}
