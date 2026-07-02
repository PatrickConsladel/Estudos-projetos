import { Routes } from '@angular/router';

import { Dashboard } from './pages/dashboard/dashboard';

import { ResumoFaturamentoDiario } from './pages/resumo-faturamento-diario/resumo-faturamento-diario';
import { ResumoObras } from './pages/resumo-obras/resumo-obras';


export const routes: Routes = [
    {path: 'Dashboard',component: Dashboard},
    {path: 'ResumoFaturamentoDiario',component: ResumoFaturamentoDiario},
    {path: 'ResumoObras',component: ResumoObras},

    {
        path: 'relatorio-producao',
        loadComponent: () =>
        import('./pages/dashboard/relatorio-producao/relatorio-producao')
            .then(m => m.RelatorioProducao)
    }
];