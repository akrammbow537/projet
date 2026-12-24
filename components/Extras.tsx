import Lightbox from "./Lightbox";
import Video from "./Video";
import { Section } from "./ui";
import { list } from "@/lib/data";
import { videoList } from "@/lib/utils";

/** Galerie et vidéos associées à un article, un événement ou une activité. */
export default async function Extras({ galleryId, videos, title }: { galleryId?: string | null; videos?: string | null; title: string }) {
  const photos = galleryId ? await list("media", { eq: { gallery_id: galleryId }, order: [["created_at"]] }) : [];
  const ids = videoList(videos);
  return (
    <>
      {photos.length > 0 && <Section title="Photos" tone="paper"><Lightbox photos={photos as any} /></Section>}
      {ids.length > 0 && <Section title="Vidéos"><div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">{ids.map((id) => <Video key={id} id={id} title={title} />)}</div></Section>}
    </>
  );
}
