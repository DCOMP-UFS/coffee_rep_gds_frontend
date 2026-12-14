import {
	type ColumnDef,
	flexRender,
	getCoreRowModel,
	type RowData,
	useReactTable,
} from "@tanstack/react-table";
import { Fragment, type ReactNode } from "react";
import { ErrorState } from "@/components/feedback/ErrorState";
import { TableSkeleton } from "@/components/feedback/TableSkeleton";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

declare module "@tanstack/react-table" {
	interface ColumnMeta<TData extends RowData, TValue> {
		/** Classes aplicadas ao cabeçalho e às células da coluna. */
		className?: string;
	}
}

interface DataTableProps<TData> {
	columns: ColumnDef<TData>[];
	data: TData[];
	getRowId: (row: TData) => string;
	isLoading: boolean;
	isError: boolean;
	onRetry: () => void;
	isRetrying?: boolean;
	/** Exibido quando a consulta terminou sem registros. */
	emptyState: ReactNode;
	/** Indica que os dados na tela são da consulta anterior e uma nova está a caminho. */
	isPlaceholderData?: boolean;
	skeletonRows?: number;
	/** Faixa acima da tabela, como o total de registros (o rodapé costuma repeti-lo). */
	header?: ReactNode;
	footer?: ReactNode;
	caption: string;
	/** Conteúdo da linha extra, abaixo da linha de dados, quando a expansão está aberta. */
	renderExpandedRow?: (row: TData) => ReactNode;
}

/**
 * Tabela de apresentação: ordenação e paginação ficam com o backend, então aqui só se
 * renderizam as linhas recebidas, com os estados de carga, erro e vazio.
 */
export function DataTable<TData>({
	columns,
	data,
	getRowId,
	isLoading,
	isError,
	onRetry,
	isRetrying,
	emptyState,
	isPlaceholderData = false,
	skeletonRows = 5,
	header,
	footer,
	caption,
	renderExpandedRow,
}: DataTableProps<TData>) {
	const table = useReactTable({
		data,
		columns,
		getRowId,
		getCoreRowModel: getCoreRowModel(),
	});

	if (isError && data.length === 0) {
		return <ErrorState onRetry={onRetry} isRetrying={isRetrying} />;
	}

	if (!isLoading && data.length === 0) {
		return emptyState;
	}

	return (
		<>
			{header && <div className="border-b px-4 py-3 text-sm text-muted-foreground">{header}</div>}
			<Table
				aria-busy={isLoading || isPlaceholderData}
				className={cn("transition-opacity", isPlaceholderData && "opacity-60")}
			>
				<caption className="sr-only">{caption}</caption>
				<TableHeader>
					{table.getHeaderGroups().map((headerGroup) => (
						<TableRow key={headerGroup.id} className="bg-muted/60 hover:bg-muted/60">
							{headerGroup.headers.map((header) => (
								<TableHead
									key={header.id}
									className={cn(
										"h-11 px-4 text-xs font-semibold tracking-wide text-muted-foreground uppercase",
										header.column.columnDef.meta?.className,
									)}
								>
									{header.isPlaceholder
										? null
										: flexRender(header.column.columnDef.header, header.getContext())}
								</TableHead>
							))}
						</TableRow>
					))}
				</TableHeader>
				<TableBody>
					{isLoading ? (
						<TableSkeleton rows={skeletonRows} columns={columns.length} />
					) : (
						table.getRowModel().rows.map((row) => {
							const expandedContent = renderExpandedRow?.(row.original);
							return (
								<Fragment key={row.id}>
									<TableRow aria-expanded={expandedContent ? true : undefined}>
										{row.getVisibleCells().map((cell) => (
											<TableCell
												key={cell.id}
												className={cn(
													"px-4 py-3 whitespace-normal wrap-break-word",
													cell.column.columnDef.meta?.className,
												)}
											>
												{flexRender(cell.column.columnDef.cell, cell.getContext())}
											</TableCell>
										))}
									</TableRow>
									{expandedContent ? (
										<TableRow>
											<TableCell
												colSpan={columns.length}
												className="bg-muted/30 px-4 py-3 whitespace-normal"
											>
												{expandedContent}
											</TableCell>
										</TableRow>
									) : null}
								</Fragment>
							);
						})
					)}
				</TableBody>
			</Table>
			{footer}
		</>
	);
}
