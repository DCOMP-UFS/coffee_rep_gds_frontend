import { Button } from "@/components/ui/button";
import { type AuditDetailItem, auditDetailItems, formatAuditDetails } from "./format-details";

interface AuditDetailsCellProps {
	eventId: number;
	details: Record<string, unknown> | null | undefined;
	expanded: boolean;
	onToggle: () => void;
}

export function auditDetailsPanelId(eventId: number): string {
	return `audit-details-${eventId}`;
}

/** Resumo da linha e o controle para abrir ou fechar a lista completa. */
export function AuditDetailsCell({ eventId, details, expanded, onToggle }: AuditDetailsCellProps) {
	const items = auditDetailItems(details);
	if (items.length === 0) {
		return <span className="text-sm text-muted-foreground">—</span>;
	}

	const summary = formatAuditDetails(details);
	const panelId = auditDetailsPanelId(eventId);

	return (
		<div className="flex flex-col items-start gap-1">
			<span className="text-sm text-muted-foreground">{summary}</span>
			<Button
				type="button"
				variant="ghost"
				size="sm"
				className="h-auto px-0 text-primary"
				aria-expanded={expanded}
				aria-controls={expanded ? panelId : undefined}
				aria-label={
					expanded ? `Ocultar detalhes do evento ${eventId}` : `Ver detalhes do evento ${eventId}`
				}
				onClick={onToggle}
			>
				{expanded ? "Ocultar detalhes" : "Ver detalhes"}
			</Button>
		</div>
	);
}

/** Lista rótulo/valor da linha expandida, já traduzida pelo formatador. */
export function AuditDetailsList({
	eventId,
	items,
}: {
	eventId: number;
	items: readonly AuditDetailItem[];
}) {
	return (
		<dl id={auditDetailsPanelId(eventId)} className="grid gap-2 sm:grid-cols-2">
			{items.map((item) => (
				<div key={item.key} className="grid gap-0.5">
					<dt className="text-xs text-muted-foreground">{item.label}</dt>
					<dd className="text-sm font-medium">{item.value}</dd>
				</div>
			))}
		</dl>
	);
}
