import PhotosManager from "@/components/admin/photos-manager";
import {
  getAdminPhotos,
  getNeighbourhoods,
  getPhotographers,
  getThemes,
} from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function AdminPhotosPage() {
  const [photos, photographers, themes, neighbourhoods] = await Promise.all([
    getAdminPhotos(),
    getPhotographers(),
    getThemes(),
    getNeighbourhoods(),
  ]);

  return (
    <PhotosManager
      photos={photos}
      photographers={photographers}
      themes={themes}
      neighbourhoods={neighbourhoods}
    />
  );
}
