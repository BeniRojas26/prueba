import React from 'react';
import { ClipboardList, User, Armchair, Wine, Truck, CreditCard, MessageSquare } from 'lucide-react';

export const EVENT_SUMMARY_ITEMS = [
  {
    id: 1,
    key: "detallesEvento",
    title: "Detalles del evento",
    subtitle: "Fecha, hora, lugar y estilo",
    icon: <ClipboardList size={18} />
  },
  {
    id: 2,
    key: "contactoPrincipal",
    title: "Contacto principal",
    subtitle: "Información de contacto",
    icon: <User size={18} />
  },
  {
    id: 3,
    key: "mobiliario",
    title: "Mobiliario",
    subtitle: "Mesas, barras, sillas y decoración",
    icon: <Armchair size={18} />
  },
  {
    id: 4,
    key: "cocteles",
    title: "Elección de cocteles",
    subtitle: "Menú y selección de bebidas",
    icon: <Wine size={18} />
  },
  {
    id: 5,
    key: "logistica",
    title: "Logística del evento",
    subtitle: "Montaje, necesidades y horarios",
    icon: <Truck size={18} />
  },
  {
    id: 6,
    key: "pagos",
    title: "Pagos",
    subtitle: "Anticipo y pagos restantes",
    icon: <CreditCard size={18} />
  },
  {
    id: 7,
    key: "encuesta",
    title: "Encuesta",
    subtitle: "Cuéntanos tu experiencia",
    icon: <MessageSquare size={18} />
  }
];
