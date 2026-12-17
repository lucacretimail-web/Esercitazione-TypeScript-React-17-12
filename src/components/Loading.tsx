import { Spinner } from 'react-bootstrap'

// Loading: attesa di una risposta, annunciata agli screen reader
export default function Loading() {
  return (
    <div className="py-5 text-center" role="status">
      <Spinner animation="border" aria-hidden="true" />
      <p className="mt-3">Caricamento in corso…</p>
    </div>
  )
}
