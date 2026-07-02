import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { timeout, retry } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { LinhaDiaria } from '../pages/dashboard/dashboard';
import { map } from 'rxjs/operators';

export interface TotaisDashboard {
  valorFaturado: number;
  impostoPrevisto?: number;
  custoMaterial?: number;
  custoEquipamento?: number;
  custoMaoDeObraEnsin?: number;
  custoMaoDeObraTerceirizada?: number;
  resultadoPrevisto?: number;
}

interface ObraResumo {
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

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private apiUrl = '/api';
  private readonly REQUEST_TIMEOUT = 10000; // 10 segundos

  constructor(private http: HttpClient) {}

  getClientes(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/clientes`).pipe(
      timeout(this.REQUEST_TIMEOUT),
      retry(1),
      map(res => res.data ?? [])
    );
  }

  getProdutos(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/produtos`).pipe(
      timeout(this.REQUEST_TIMEOUT),
      retry(1),
      map(res => res.data ?? [])
    );
  }

  getTotais(): Observable<TotaisDashboard> {
    return this.http.get<TotaisDashboard>(
      `${this.apiUrl}/linhas/totais`
    ).pipe(
      timeout(this.REQUEST_TIMEOUT),
      retry(1)
    );
  }

  getLinhas(): Observable<LinhaDiaria[]> {
    return this.http.get<any>(`${this.apiUrl}/linhas`).pipe(
      timeout(this.REQUEST_TIMEOUT),
      retry(1),
      map(res => {
        const raw: any[] = res?.data ?? [];

        console.log('[DashboardService] RAW API:', raw);

        return raw.map((row, index) => {
          const valorFaturado = Number(row.valorFaturado ?? 0);
          const resultadoPrevisto = Number(row.resultadoPrevisto ?? 0);
          const custoMaoDeObraEnsin = Number(row.custoMaoDeObraEnsin ?? 0);

          return {
            data: row.data || `Linha ${index + 1}`,
            centroCusto: Number(row.centroCusto ?? 0),
            obra: row.obra ?? 'Sem obra',
            // texto exibido na tabela
            maoDeObra: row.maoDeObra ?? '0',
            valorFaturado,
            impostoPrevisto: Number(row.impostoPrevisto ?? 0),
            custoMaterial: Number(row.custoMaterial ?? 0),
            custoEquipamento: Number(row.custoEquipamento ?? 0),
            custoMaoDeObraEnsin,
            custoMaoDeObraTerceirizada: Number(row.custoMaoDeObraTerceirizada ?? 0),
            resultadoPrevisto,
            percentualLucro:
              valorFaturado > 0
                ? resultadoPrevisto / valorFaturado
                : 0
          };
        });
      })
    );
  }

  getObraResumo(): Observable<ObraResumo[]> {
    return this.http.get<any>(`${this.apiUrl}/obras/resumo`).pipe(
      timeout(this.REQUEST_TIMEOUT),
      retry(1),
      map(res => res.data ?? [])
    );
  }
}