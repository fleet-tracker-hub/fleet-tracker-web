import { type Shipment } from '@fleet-tracker-web/data-access';
interface Props {
    shipment: Shipment | null;
    onClose: () => void;
    onAssigned: () => void;
}
export declare function AssignDrawer({ shipment, onClose, onAssigned }: Props): import("react").JSX.Element;
export {};
