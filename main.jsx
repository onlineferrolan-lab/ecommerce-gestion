@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Outfit:wght@400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body { @apply bg-dark-50 text-dark-500 antialiased; }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-thumb { @apply bg-dark-200 rounded-full; }
}
@layer components {
  .card { @apply bg-white rounded-xl border border-dark-100 shadow-sm; }
  .btn { @apply font-medium px-4 py-2 rounded-lg transition-all duration-150 active:scale-[0.97] disabled:opacity-40 text-sm; }
  .btn-red { @apply btn bg-ferro-500 hover:bg-ferro-600 text-white; }
  .btn-gray { @apply btn bg-dark-100 hover:bg-dark-200 text-dark-500; }
  .btn-ghost { @apply btn text-dark-400 hover:bg-dark-100; }
  .inp { @apply w-full px-3 py-2 bg-white border border-dark-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ferro-200 focus:border-ferro-400 transition-all; }
  .sel { @apply inp appearance-none cursor-pointer; }
  .badge { @apply inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap; }
  .th { @apply text-left py-2.5 px-3 text-dark-400 font-semibold text-[11px] uppercase tracking-wider bg-dark-50; }
  .td { @apply py-2.5 px-3 text-sm border-t border-dark-50; }
  .e-pendiente { @apply bg-red-100 text-red-800; }
  .e-erp { @apply bg-orange-100 text-orange-800; }
  .e-doc { @apply bg-yellow-100 text-yellow-800; }
  .e-web { @apply bg-blue-100 text-blue-800; }
  .e-ok { @apply bg-emerald-100 text-emerald-800; }
  .e-curso { @apply bg-amber-100 text-amber-800; }
  .e-abierta { @apply bg-red-100 text-red-800; }
  .e-resuelta { @apply bg-emerald-100 text-emerald-800; }
  .e-ejecutada { @apply bg-emerald-100 text-emerald-800; }
  .p-alta { @apply bg-red-500 text-white; }
  .p-media { @apply bg-amber-400 text-amber-900; }
  .p-baja { @apply bg-emerald-500 text-white; }
}
@keyframes fadeIn { from{opacity:0;transform:translateY(4px)} to{opacity:1;transform:translateY(0)} }
.fade-in { animation: fadeIn .25s ease-out forwards; }
