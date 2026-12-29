import { MetadataRoute } from 'next'
import { MANIFEST_ICONS } from '@/lib/app-icons'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'AvCollect',
    short_name: 'AvCollect',
    description: 'Modern Asset Collection & Digital Management Tool',
    start_url: '/',
    display: 'standalone',
    // 與 globals.css 的 --background、layout 的 themeColor 同色，開啟畫面才不會閃色
    background_color: '#17171f',
    theme_color: '#17171f',
    icons: [...MANIFEST_ICONS],
  }
}
