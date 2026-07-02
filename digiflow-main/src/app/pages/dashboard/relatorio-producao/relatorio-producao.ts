import { Component } from '@angular/core';
import { CurrencyPipe, DecimalPipe, NgFor } from '@angular/common';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export interface ItemProducao {
  projeto: string;
  os: string;
  local: string;
  data: string;
  codigoServico: string;
  descricaoServico: string;
  descricao: string;
  un: string;
  quantidadeRealizado: number;
  precoUnitReajustado: number;
  totalComReajuste: number;
}

@Component({
  selector: 'app-relatorio-producao',
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe, NgFor],
  templateUrl: './relatorio-producao.html',
  styleUrl: './relatorio-producao.scss'
})
export class RelatorioProducao {

  nomeConsorcio = 'Consorcio Vias Paulistanas (CET)';
  dataEmissao = '19/05/2026';
  medicaoNumero = '66';
  periodoObras = '11/05/2026 a 10/06/2026';
  diaFaturamento = '15/05/2026';

  totalValor = 18200.16;
  totalReajuste = 4827.01;
  totalComReajuste = 23027.17;

  itens: ItemProducao[] = [ /* seus dados aqui */ ];

  async gerarPDF() {
    const elemento = document.getElementById('relatorio-pdf')!;

    const canvas = await html2canvas(elemento, {
      scale: 2,           // resolução alta
      useCORS: true,
      backgroundColor: '#ffffff'
    });

    const imgData = canvas.toDataURL('image/png');

    const pdf = new jsPDF({
      orientation: 'landscape',  // paisagem, igual ao relatório
      unit: 'mm',
      format: 'a4'
    });

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`relatorio-producao-${this.dataEmissao.replace(/\//g, '-')}.pdf`);
  }
}