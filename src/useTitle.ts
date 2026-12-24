import { useEffect } from 'react'

/** Prefixes the document title while the calling page is shown. */
export function useTitle(page: string) {
  useEffect(() => {
    const title = document.title
    document.title = `${page} | ${title}`
    return () => {
      document.title = title
    }
  }, [page])
}
