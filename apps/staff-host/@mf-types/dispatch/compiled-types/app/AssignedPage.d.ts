import { type Shipment } from '@fleet-tracker-web/data-access';
interface Props {
    rows: Shipment[] | null;
    error: string | null;
    onRetry: () => void;
}
export declare function AssignedPage({ rows, error }: Props): import("react").JSX.Element;
export {};
