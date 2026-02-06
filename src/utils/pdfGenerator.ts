import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DiarizedTurn } from '../types';

export const generatePDFReport = (transcript: DiarizedTurn[], filename: string = 'rapport-naarastudio.pdf') => {
    const doc = new jsPDF();

    // --- Configuration ---
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;
    const primaryColor = '#3b82f6'; // Blue
    const secondaryColor = '#1e293b'; // Dark Slate

    // --- Header ---
    // Logo placeholder (Text for now)
    doc.setFontSize(24);
    doc.setTextColor(primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.text('Naarastudio', margin, 25);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'normal');
    doc.text('Rapport de Diarisation & Traduction', margin, 32);

    // Date
    const date = new Date().toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
    doc.text(`Généré le : ${date}`, pageWidth - margin - 60, 25);

    // Divider Line
    doc.setDrawColor(200);
    doc.line(margin, 40, pageWidth - margin, 40);

    // --- Content ---
    // We use autoTable for a clean layout of the transcript
    const tableData = transcript.map(turn => [turn.speaker, turn.text]);

    autoTable(doc, {
        startY: 50,
        head: [['Interlocuteur', 'Transcription / Traduction']],
        body: tableData,
        theme: 'grid',
        headStyles: {
            fillColor: primaryColor,
            textColor: 255,
            fontStyle: 'bold',
            halign: 'left',
        },
        columnStyles: {
            0: { cellWidth: 40, fontStyle: 'bold', textColor: secondaryColor },
            1: { cellWidth: 'auto', textColor: 50 },
        },
        styles: {
            fontSize: 10,
            cellPadding: 6,
            overflow: 'linebreak',
        },
        alternateRowStyles: {
            fillColor: [248, 250, 252],
        },
        margin: { top: 50, right: margin, bottom: 30, left: margin },
        didDrawPage: (data) => {
            // Footer
            const pageCount = doc.getNumberOfPages();
            doc.setFontSize(8);
            doc.setTextColor(150);
            doc.text(
                `Page ${pageCount}`,
                pageWidth / 2,
                pageHeight - 15,
                { align: 'center' }
            );
            doc.text(
                'Naarastudio AI - Powered by Gemini',
                margin,
                pageHeight - 15
            );
        },
    });

    // --- Save ---
    doc.save(filename);
};
