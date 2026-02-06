import { DiarizedTurn } from '../types';

export const generateSRT = (transcript: DiarizedTurn[]): string => {
    let srt = '';
    let index = 1;
    let currentTime = 0;

    transcript.forEach(turn => {
        const duration = Math.max(3, turn.text.split(' ').length * 0.4); // Estimate duration
        const startTime = formatSRTTime(currentTime);
        const endTime = formatSRTTime(currentTime + duration);

        srt += `${index}\n`;
        srt += `${startTime} --> ${endTime}\n`;
        srt += `${turn.speaker}: ${turn.text}\n\n`;

        currentTime += duration;
        index++;
    });

    return srt;
};

export const generateVTT = (transcript: DiarizedTurn[]): string => {
    let vtt = 'WEBVTT\n\n';
    let currentTime = 0;

    transcript.forEach(turn => {
        const duration = Math.max(3, turn.text.split(' ').length * 0.4);
        const startTime = formatVTTTime(currentTime);
        const endTime = formatVTTTime(currentTime + duration);

        vtt += `${startTime} --> ${endTime}\n`;
        vtt += `<v ${turn.speaker}>${turn.text}\n\n`;

        currentTime += duration;
    });

    return vtt;
};

const formatSRTTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);

    return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(ms, 3)}`;
};

const formatVTTTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);

    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${pad(ms, 3)}`;
};

const pad = (num: number, size: number = 2): string => {
    return num.toString().padStart(size, '0');
};

export const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};
