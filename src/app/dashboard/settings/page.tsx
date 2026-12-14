'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { useMyRestaurant, useUpdateMyRestaurant, useUploadLogo, useRemoveLogo } from '@/hooks/useRestaurant';
import { useAuth } from '@/lib/auth';
import { PageHeader } from '@/components/ui/page-header';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { AxiosError } from 'axios';
import { ApiError } from '@/types';
import { Upload, X, Loader2 } from 'lucide-react';

const schema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(150),
  primaryColor: z.string().trim().refine(
    value => value === '' || /^#[0-9a-fA-F]{6}$/.test(value),
    'Enter a valid hex color, e.g. #2563EB'
  ),
});

type FormData = z.infer<typeof schema>;

const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const ALLOWED_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp'];

export default function SettingsPage() {
  const { isOwner } = useAuth();
  const { data: restaurant, isLoading } = useMyRestaurant();
  const updateRestaurant = useUpdateMyRestaurant();
  const uploadLogo = useUploadLogo();
  const removeLogo = useRemoveLogo();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      primaryColor: '',
    },
  });

  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);

  const primaryColor = watch('primaryColor');

  useEffect(() => {
    if (restaurant) {
      reset({
        name: restaurant.name,
        primaryColor: restaurant.primaryColor ?? '',
      });
      if (restaurant.hasLogo) {
        setLogoPreview(`/api/restaurants/${restaurant.slug}/logo`);
      } else if (restaurant.logoUrl) {
        setLogoPreview(restaurant.logoUrl);
      } else {
        setLogoPreview(null);
      }
    }
  }, [restaurant, reset]);

  function validateFile(file: File): string | null {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Invalid file type. Only PNG, JPEG, and WebP are allowed.';
    }
    if (file.size > MAX_LOGO_SIZE) {
      return 'File size exceeds 2 MB limit.';
    }
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !ALLOWED_EXTENSIONS.includes(extension)) {
      return 'Invalid file extension. Only PNG, JPEG, and WebP are allowed.';
    }
    return null;
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = validateFile(file);
    if (error) {
      setLogoError(error);
      setLogoFile(null);
      setLogoPreview(null);
      return;
    }

    setLogoError(null);
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  async function handleLogoUpload() {
    if (!logoFile) return;

    try {
      await uploadLogo.mutateAsync(logoFile);
      toast.success('Logo uploaded successfully');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      toast.error(axiosErr.response?.data?.error || 'Failed to upload logo');
      setLogoFile(null);
      setLogoPreview(null);
    }
  }

  async function handleLogoRemove() {
    try {
      await removeLogo.mutateAsync();
      setLogoPreview(null);
      setLogoFile(null);
      toast.success('Logo removed');
      setShowRemoveConfirm(false);
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      toast.error(axiosErr.response?.data?.error || 'Failed to remove logo');
    }
  }

  async function onSubmit(values: FormData) {
    try {
      await updateRestaurant.mutateAsync({
        name: values.name.trim(),
        logoUrl: restaurant?.logoUrl ?? null,
        primaryColor: values.primaryColor.trim() || null,
      });

      toast.success('Restaurant settings updated');
    } catch (err) {
      const axiosErr = err as AxiosError<ApiError>;
      toast.error(axiosErr.response?.data?.error || 'Failed to update');
    }
  }

  const isUploading = uploadLogo.isPending;
  const isRemoving = removeLogo.isPending;
  const hasLogo = logoPreview !== null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title="Restaurant Settings"
        subtitle="Manage your restaurant name, branding, and account preferences."
      />

      {/* Restaurant details */}
      <div className="rounded-md" style={{ background: 'var(--ds-surface)', border: '1px solid var(--ds-border)' }}>
        <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--ds-border)' }}>
          <p className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Restaurant Details</p>
        </div>

        <div className="px-5 py-5 space-y-5">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-2/3" />
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Restaurant name */}
              <div className="space-y-1.5">
                <Label htmlFor="name" style={{ color: 'var(--ds-text-2)' }}>Restaurant name</Label>
                <Input
                  id="name"
                  {...register('name')}
                  disabled={!isOwner}
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
              </div>

              {/* Logo Upload */}
              <div className="space-y-1.5">
                <Label htmlFor="logoUpload" style={{ color: 'var(--ds-text-2)' }}>Logo (optional)</Label>

                <div className="space-y-3">
                  {/* Upload area / Preview */}
                  <div className="relative">
                    <input
                      id="logoUpload"
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      disabled={!isOwner || isUploading || isRemoving}
                      className="hidden"
                      aria-describedby="logo-hint logo-error"
                    />

                    <label
                      htmlFor="logoUpload"
                      className={`cursor-pointer relative rounded-lg border-2 border-dashed transition-colors ${
                        !isOwner || isUploading || isRemoving
                          ? 'opacity-50 cursor-not-allowed'
                          : 'hover:border-primary hover:bg-primary/5'
                      }`}
                      style={{
                        borderColor: logoError ? 'var(--ds-red)' : 'var(--ds-border)',
                        background: hasLogo ? 'transparent' : 'var(--ds-bg)',
                      }}
                    >
                      {hasLogo ? (
                        // Preview existing logo
                        <div className="relative aspect-square max-w-xs mx-auto">
                          <Image
                            src={logoPreview}
                            alt="Current logo preview"
                            fill
                            className="object-contain rounded"
                          />
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="text-white hover:bg-white/20"
                              onClick={() => setShowRemoveConfirm(true)}
                              disabled={isRemoving}
                            >
                              <X className="h-4 w-4" />
                              <span className="ml-1">Remove</span>
                            </Button>
                          </div>
                          {isRemoving && (
                            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                              <Loader2 className="h-6 w-6 animate-spin text-white" />
                            </div>
                          )}
                        </div>
                      ) : (
                        // Upload drop zone
                        <div className="py-8 px-4 text-center">
                          <Upload className="h-10 w-10 mx-auto mb-3" style={{ color: 'var(--ds-text-3)' }} />
                          <p className="text-sm font-medium" style={{ color: 'var(--ds-text)' }}>
                            Click to upload logo
                          </p>
                          <p className="text-xs mt-1" style={{ color: 'var(--ds-text-3)' }}>
                            PNG, JPEG, or WebP · Max 2 MB
                          </p>
                        </div>
                      )}
                    </label>

                    {logoError && (
                      <p id="logo-error" className="text-xs text-red-500 mt-1" role="alert">
                        {logoError}
                      </p>
                    )}
                  </div>

                  {logoFile && !hasLogo && !isUploading && (
                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                        Ready to upload: {logoFile.name} ({(logoFile.size / 1024).toFixed(1)} KB)
                      </span>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={handleLogoUpload}
                        disabled={isUploading}
                        loading={isUploading}
                      >
                        Upload
                      </Button>
                    </div>
                  )}

                  <p id="logo-hint" className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                    Upload a custom logo image. Leave empty to use the default SpiceRoute logo.
                    Supported formats: PNG, JPEG, WebP. Maximum size: 2 MB.
                  </p>
                </div>
              </div>

              {/* Primary color */}
              <div className="space-y-1.5">
                <Label htmlFor="primaryColor" style={{ color: 'var(--ds-text-2)' }}>Primary brand color (optional)</Label>
                <div className="flex items-center gap-3">
                  <Input
                    id="primaryColor"
                    placeholder="#2563EB"
                    {...register('primaryColor')}
                    disabled={!isOwner}
                    className={errors.primaryColor ? 'border-red-500' : ''}
                  />
                  <div
                    className="h-9 w-12 shrink-0 rounded border"
                    style={{
                      backgroundColor: /^#[0-9a-fA-F]{6}$/.test(primaryColor || '')
                        ? primaryColor
                        : '#7A0E22',
                      borderColor: 'var(--ds-border)',
                    }}
                    title="Color preview"
                  />
                </div>
                {errors.primaryColor && (
                  <p className="text-xs text-red-500">{errors.primaryColor.message}</p>
                )}
                <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                  Use a six-digit hex color, such as #2563EB. Leave empty for the default color.
                </p>
              </div>

              {/* Slug — read-only */}
              <div className="space-y-1.5">
                <Label style={{ color: 'var(--ds-text-2)' }}>URL slug</Label>
                <Input
                  value={restaurant?.slug ?? ''}
                  disabled
                  className="font-mono text-sm"
                />
                <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                  Slug cannot be changed — it is embedded in existing QR code URLs.
                </p>
              </div>

              {/* Status — read-only */}
              <div className="space-y-1.5">
                <Label style={{ color: 'var(--ds-text-2)' }}>Status</Label>
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium"
                    style={restaurant?.status === 'ACTIVE'
                      ? { background: 'var(--ds-green-muted)', color: 'var(--ds-green-text)' }
                      : { background: 'var(--ds-red-muted)', color: 'var(--ds-red-text)' }
                    }
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: restaurant?.status === 'ACTIVE' ? 'var(--ds-green)' : 'var(--ds-red)' }}
                    />
                    {restaurant?.status ?? '—'}
                  </span>
                </div>
                {restaurant?.status === 'SUSPENDED' && (
                  <p className="text-xs" style={{ color: 'var(--ds-red-text)' }}>
                    Your restaurant is suspended. Contact platform support.
                  </p>
                )}
              </div>

              {isOwner && (
                <div className="pt-2">
                  <Button type="submit" disabled={isSubmitting || !isDirty} loading={isSubmitting}>
                    Save Changes
                  </Button>
                </div>
              )}

              {!isOwner && (
                <p className="text-xs" style={{ color: 'var(--ds-text-3)' }}>
                  Editing restaurant settings requires Owner access.
                </p>
              )}
            </form>
          )}
        </div>
      </div>

      {/* Account info — read-only display */}
      <div className="rounded-md" style={{ background: 'var(--ds-surface)', border: '1px solid var(--ds-border)' }}>
        <div className="px-5 py-4" style={{ borderBottom: '1px solid var(--ds-border)' }}>
          <p className="text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>Account Info</p>
        </div>

        <div className="px-5 py-5 space-y-3">
          <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--ds-border)' }}>
            <span className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Restaurant ID</span>
            <span className="text-xs font-mono" style={{ color: 'var(--ds-text-2)' }}>
              {restaurant?.id?.slice(0, 8)}…
            </span>
          </div>

          <div className="flex items-center justify-between py-2">
            <span className="text-xs" style={{ color: 'var(--ds-text-3)' }}>Registered</span>
            <span className="text-xs" style={{ color: 'var(--ds-text-2)' }}>
              {restaurant?.createdAt
                ? new Date(restaurant.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })
                : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Remove Logo Confirmation Dialog */}
      {showRemoveConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-sm rounded-xl p-6" style={{ background: 'var(--ds-surface)', border: '1px solid var(--ds-border)' }}>
            <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--ds-text)' }}>Remove Logo?</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--ds-text-2)' }}>
              This will delete your custom logo and revert to the default SpiceRoute logo. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowRemoveConfirm(false)} disabled={isRemoving}>
                Cancel
              </Button>
              <Button variant="destructive" size="sm" onClick={handleLogoRemove} loading={isRemoving}>
                Remove Logo
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}