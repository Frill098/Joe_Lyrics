export default function AlbumDetailPage({
  params,
}: {
  params: { slug: string }
}) {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Détail Album: {params.slug}</h1>
    </div>
  )
}
