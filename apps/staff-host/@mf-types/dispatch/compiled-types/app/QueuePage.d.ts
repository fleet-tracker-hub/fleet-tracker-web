import type { Shipment } from '@fleet-tracker-web/data-access';
interface Props {
    rows: Shipment[] | null;
    error: string | null;
    onRetry: () => void;
    onChanged: () => void;
}
export declare function QueuePage({ rows, error, onRetry, onChanged }: Props): import("react").JSX.Element;
export {};
