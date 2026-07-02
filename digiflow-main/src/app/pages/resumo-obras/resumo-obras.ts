import { Component, OnDestroy, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { CurrencyPipe, NgClass } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';
import { MatPaginator, MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { DashboardService } from '../../services/dashboard.service';

interface ResumoObra {
  centroCustoId: number;
  obra: string;
  nomeProjeto: string;
  data: string;
  medicaoId: number;
  totalLancamentos: number;
  valorFaturado: number;
  custoTotal: number;
  resultado: number;
}

interface FiltroOpcao {
  valor: string;
  label: string;
}

@Component({
  selector: 'app-resumo-obras',
  standalone: true,
  imports: [CurrencyPipe, NgClass, FormsModule, MatPaginatorModule, MatSelectModule, MatFormFieldModule, MatInputModule, MatAutocompleteModule],
  templateUrl: './resumo-obras.html',
  styleUrl: './resumo-obras.scss'
})
export class ResumoObras implements OnInit, OnDestroy, AfterViewInit {
  private destroy$ = new Subject<void>();

  loading = true;
  loadError: string | null = null;

  obras: ResumoObra[] = [];
  obrasFiltradas: ResumoObra[] = [];
  obrasPaginadas: ResumoObra[] = [];

  filtroData: string | null = null;
  filtroMedicaoId: number | null = null;
  filtroObra: string = '';
  filtroProjeto: string = '';

  filtroOpcoesObra: FiltroOpcao[] = [];
  filtroOpcoesProjeto: FiltroOpcao[] = [];
  filtroOpcoesData: FiltroOpcao[] = [];
  filtroOpcoesMedicao: FiltroOpcao[] = [];
  
  filtroOpcoesObraFiltrado: FiltroOpcao[] = [];
  filtroOpcoesProjetoFiltrado: FiltroOpcao[] = [];
  filtroOpcoesDataFiltrado: FiltroOpcao[] = [];
  filtroOpcoesMedicaoFiltrado: FiltroOpcao[] = [];

  pageSize = 10;
  pageSizeOptions = [5, 10, 20, 50];

  totais = {
    obras: 0,
    lancamentos: 0,
    valorFaturado: 0,
    custoTotal: 0,
    resultado: 0
  };

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  private paginatorNeedReset = false;

  get filtroMedicaoIdStr(): string {
    return this.filtroMedicaoId != null ? String(this.filtroMedicaoId) : '';
  }

  set filtroMedicaoIdStr(value: string) {
    this.filtroMedicaoId = value ? +value : null;
  }

  constructor(
    private dashboardService: DashboardService,
    private router: Router
  ) {}

  formatarData(data: string | undefined | null): string {
    if (!data) return '';
    if (/^\d{4}-\d{2}-\d{2}/.test(data)) {
      const [ano, mes, dia] = data.split('-');
      return `${dia}/${mes}/${ano}`;
    }
    if (/^\d{2}\/\d{2}\/\d{4}/.test(data)) {
      return data;
    }
    return data;
  }

  ngOnInit(): void {
    this.carregarDados();
  }

  ngAfterViewInit(): void {
    this.paginarDados();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  carregarDados(): void {
    this.loading = true;
    this.loadError = null;

    this.dashboardService.getObraResumo()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: obras => {
          this.obras = obras ?? [];
          this.extrairOpcoesFiltro();
          this.paginatorNeedReset = true;
          this.aplicarFiltro();
          this.loading = false;
        },
        error: err => {
          this.loading = false;
          this.loadError = `Erro ao carregar obras: ${err?.message || 'desconhecido'}`;
          this.obras = [];
          this.obrasFiltradas = [];
          this.obrasPaginadas = [];
        }
      });
  }

  private extrairOpcoesFiltro(): void {
    const obrasUnicas = [...new Set(this.obras.map(o => o.obra))].filter(Boolean).sort();
    this.filtroOpcoesObra = [{ valor: '', label: 'Todas as Obras' }, ...obrasUnicas.map(obra => ({ valor: obra, label: obra }))];
    this.filtroOpcoesObraFiltrado = [...this.filtroOpcoesObra];

    const projetosUnicos = [...new Set(this.obras.map(o => o.nomeProjeto))].filter(Boolean).sort();
    this.filtroOpcoesProjeto = [{ valor: '', label: 'Todos os Projetos' }, ...projetosUnicos.map(projeto => ({ valor: projeto, label: projeto }))];
    this.filtroOpcoesProjetoFiltrado = [...this.filtroOpcoesProjeto];

    const datasUnicas = [...new Set(this.obras.map(o => o.data))].filter(Boolean).sort();
    this.filtroOpcoesData = [{ valor: '', label: 'Todas as Datas' }, ...datasUnicas.map(data => ({ valor: data, label: this.formatarData(data) }))];
    this.filtroOpcoesDataFiltrado = [...this.filtroOpcoesData];

    const medicoesUnicas = [...new Set(this.obras.map(o => o.medicaoId))].filter(Boolean).sort((a, b) => a - b);
    this.filtroOpcoesMedicao = [{ valor: '', label: 'Todas as Medições' }, ...medicoesUnicas.map(id => ({ valor: String(id), label: `Medição ${id}` }))];
    this.filtroOpcoesMedicaoFiltrado = [...this.filtroOpcoesMedicao];
  }

  filtrarOpcoesData(valor: string): void {
    const termo = valor?.toLowerCase() || '';
    this.filtroOpcoesDataFiltrado = this.filtroOpcoesData.filter(opcao => 
      opcao.label.toLowerCase().includes(termo)
    );
  }

  filtrarOpcoesMedicao(valor: string): void {
    const termo = valor?.toLowerCase() || '';
    this.filtroOpcoesMedicaoFiltrado = this.filtroOpcoesMedicao.filter(opcao => 
      opcao.label.toLowerCase().includes(termo)
    );
  }

  filtrarObras(valor: string): void {
    const termo = valor?.toLowerCase() || '';
    this.filtroOpcoesObraFiltrado = this.filtroOpcoesObra.filter(opcao => 
      opcao.label.toLowerCase().includes(termo)
    );
  }

  filtrarProjetos(valor: string): void {
    const termo = valor?.toLowerCase() || '';
    this.filtroOpcoesProjetoFiltrado = this.filtroOpcoesProjeto.filter(opcao => 
      opcao.label.toLowerCase().includes(termo)
    );
  }

  irParaDashboard(): void {
    this.router.navigate(['/Dashboard']);
  }

  aplicarFiltro(): void {
    this.obrasFiltradas = this.obras.filter(obra => {
      const matchData = !this.filtroData || obra.data === this.filtroData || this.formatarData(obra.data) === this.filtroData;
      const matchMedicao = !this.filtroMedicaoId || obra.medicaoId === this.filtroMedicaoId;
      const matchObra = !this.filtroObra || 
        obra.obra?.toLowerCase().includes(this.filtroObra.toLowerCase());
      const matchProjeto = !this.filtroProjeto || 
        obra.nomeProjeto?.toLowerCase().includes(this.filtroProjeto.toLowerCase());
      return matchData && matchMedicao && matchObra && matchProjeto;
    });
    this.paginarDados();
    this.calcularTotais();
  }

  paginarDados(): void {
    const pageIndex = this.paginator?.pageIndex ?? 0;
    const startIndex = pageIndex * this.pageSize;
    this.obrasPaginadas = this.obrasFiltradas.slice(startIndex, startIndex + this.pageSize);
  }

  onPageChange(event: PageEvent): void {
    this.pageSize = event.pageSize;
    this.paginarDados();
  }

  filtroAtivo(): boolean {
    return !!(this.filtroData || this.filtroMedicaoId || this.filtroObra || this.filtroProjeto);
  }

  limparFiltro(): void {
    this.filtroData = null;
    this.filtroMedicaoId = null;
    this.filtroObra = '';
    this.filtroProjeto = '';
    this.paginatorNeedReset = true;
    this.aplicarFiltro();
  }

  private calcularTotais(): void {
    this.totais = {
      obras: this.obrasFiltradas.length,
      lancamentos: this.obrasFiltradas.reduce((acc, obra) => acc + (obra.totalLancamentos || 0), 0),
      valorFaturado: this.obrasFiltradas.reduce((acc, obra) => acc + (obra.valorFaturado || 0), 0),
      custoTotal: this.obrasFiltradas.reduce((acc, obra) => acc + (obra.custoTotal || 0), 0),
      resultado: 0
    };
    
    this.totais.resultado = this.totais.valorFaturado - this.totais.custoTotal;

    if (this.paginatorNeedReset && this.paginator) {
      setTimeout(() => {
        this.paginator.firstPage();
      });
      this.paginatorNeedReset = false;
    }
  }
}