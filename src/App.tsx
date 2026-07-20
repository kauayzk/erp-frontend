import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';

const Landing = lazy(() => import('./Landing'));
const Login = lazy(() => import('./Login'));
const Register = lazy(() => import('./Register'));
const Dashboard = lazy(() => import('./Dashboard').then((module) => ({ default: module.Dashboard })));
const Categories = lazy(() => import('./Categories').then((module) => ({ default: module.Categories })));
const Products = lazy(() => import('./Products').then((module) => ({ default: module.Products })));
const Bills = lazy(() => import('./Bills').then((module) => ({ default: module.Bills })));
const Fiados = lazy(() => import('./Fiados').then((module) => ({ default: module.Fiados })));
const POS = lazy(() => import('./POS').then((module) => ({ default: module.POS })));
const Transactions = lazy(() => import('./Transactions').then((module) => ({ default: module.Transactions })));
const Contacts = lazy(() => import('./Contacts'));
const AdminDashboard = lazy(() => import('./AdminDashboard').then((module) => ({ default: module.AdminDashboard })));
const Billing = lazy(() => import('./Billing'));
const Organization = lazy(() => import('./Organization'));

function Loading() {
  return <div className="grid min-h-screen place-items-center bg-slate-950 text-emerald-400">Carregando…</div>;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  if (!localStorage.getItem('token')) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

function Private({ children }: { children: ReactNode }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Register />} />
          <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
          <Route path="/categorias" element={<Private><Categories /></Private>} />
          <Route path="/estoque" element={<Private><Products /></Private>} />
          <Route path="/pdv" element={<Private><POS /></Private>} />
          <Route path="/contatos" element={<Private><Contacts /></Private>} />
          <Route path="/transacoes" element={<Private><Transactions /></Private>} />
          <Route path="/contas" element={<Private><Bills /></Private>} />
          <Route path="/fiados" element={<Private><Fiados /></Private>} />
          <Route path="/assinatura" element={<Private><Billing /></Private>} />
          <Route path="/empresa" element={<Private><Organization /></Private>} />
          <Route path="/admin" element={<Private><AdminDashboard /></Private>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
