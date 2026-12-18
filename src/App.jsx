import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer.jsx'
import Header from './components/Header.jsx'
import Toast from './components/Toast.jsx'
import About from './pages/About.jsx'
import Catalogue from './pages/Catalogue.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import NotFound from './pages/NotFound.jsx'
import Product from './pages/Product.jsx'
import Profile from './pages/Profile.jsx'
import SellerItemEdit from './pages/SellerItemEdit.jsx'
import SellerItemNew from './pages/SellerItemNew.jsx'
import ProtectedRoute from './auth/ProtectedRoute.jsx'
import SellerRoute from './auth/SellerRoute.jsx'

export default function App() {
  const { pathname } = useLocation()

  // Remonte en haut de page à chaque changement de page.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/catalogue" element={<Catalogue />} />
          <Route path="/produit/:id" element={<Product />} />
          <Route path="/connexion" element={<Login />} />
          <Route
            path="/profil"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vendeur/items/nouveau"
            element={
              <SellerRoute>
                <SellerItemNew />
              </SellerRoute>
            }
          />
          <Route
            path="/vendeur/items/:id/modifier"
            element={
              <SellerRoute>
                <SellerItemEdit />
              </SellerRoute>
            }
          />
          <Route path="/concept" element={<About />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <Toast />
    </>
  )
}
