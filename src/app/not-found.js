import Navbar from '@/components/Navbar/Navbar'
import Footer from '@/components/Footer/Footer'
import './not-found.css'

export default function NotFound() {
  return (
    <>
      <Navbar dark={false} />

      <div className="nf">
        <div className="nf__inner">
          <span className="nf__code">404</span>
          <h1 className="nf__title">PAGE NOT FOUND</h1>
          <p className="nf__text">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="nf__actions">
            <a href="/" className="nf__btn nf__btn--primary">Back to Home</a>
            <a href="/contact" className="nf__btn nf__btn--secondary">Contact Us</a>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}
