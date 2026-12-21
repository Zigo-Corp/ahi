import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import MainLayout from '@layouts/MainLayout';
import ProtectedRoute from '@components/ProtectedRoute';
import Home from '@pages/Home';
import { ROUTES } from '@constants/routes';

// Páginas secundarias con carga diferida: la portada no paga el
// peso de auth/listas hasta que se navega a ellas.
const CreateList = lazy(() => import('@pages/CreateList'));
const MyList = lazy(() => import('@pages/MyList'));
const SharedList = lazy(() => import('@pages/SharedList'));
const Register = lazy(() => import('@pages/Register'));
const Login = lazy(() => import('@pages/Login'));
const ForgotPassword = lazy(() => import('@pages/ForgotPassword'));
const NewPassword = lazy(() => import('@pages/NewPassword'));
const Profile = lazy(() => import('@pages/Profile'));
const Explore = lazy(() => import('@pages/Explore'));
const Terms = lazy(() => import('@pages/Terms'));
const Privacy = lazy(() => import('@pages/Privacy'));
const PublicProfile = lazy(() => import('@pages/PublicProfile'));
const NotFound = lazy(() => import('@pages/NotFound'));

/**
 * Árbol de rutas. /crear, /mi-lista y /perfil requieren sesión
 * (cada persona registrada tiene su perfil). La vista invitada
 * /l/:slug es pública: quien reserva no necesita cuenta.
 */
export const router = createBrowserRouter([
  {
    path: ROUTES.home,
    element: <MainLayout />,
    children: [
      { index: true, element: <Home /> },
      {
        path: ROUTES.create,
        element: (
          <ProtectedRoute>
            <CreateList />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.myList,
        element: (
          <ProtectedRoute>
            <MyList />
          </ProtectedRoute>
        ),
      },
      {
        path: ROUTES.profile,
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        ),
      },
      { path: ROUTES.register, element: <Register /> },
      { path: ROUTES.login, element: <Login /> },
      { path: ROUTES.forgotPassword, element: <ForgotPassword /> },
      { path: ROUTES.newPassword, element: <NewPassword /> },
      { path: ROUTES.explore, element: <Explore /> },
      { path: ROUTES.terms, element: <Terms /> },
      { path: ROUTES.privacy, element: <Privacy /> },
      { path: ROUTES.sharedList, element: <SharedList /> },
      // Perfil público ahí.com/usuario: al final, tras rutas fijas.
      { path: ROUTES.publicProfile, element: <PublicProfile /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
