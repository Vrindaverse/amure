import { TrackView } from '@/components/commerce/TrackView'

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const { order } = await searchParams
  return <TrackView initialOrderId={order ?? ''} />
}
