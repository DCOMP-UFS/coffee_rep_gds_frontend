import { auditDetailItems, formatAuditDetails } from "./format-details";

describe("formatAuditDetails", () => {
	it("devolve vazio sem detalhes", () => {
		expect(formatAuditDetails(null)).toBe("");
		expect(formatAuditDetails({})).toBe("");
	});

	it("usa rótulos em português e omite o número quando o nome veio", () => {
		expect(
			formatAuditDetails({
				salaId: 3,
				sala: "Consultório 3",
				solicitanteId: 7,
				solicitante: "Ana Souza",
				recorrente: true,
				recorrenciaId: 50,
				ocorrencias: 4,
			}),
		).toBe(
			"Sala: Consultório 3 · Solicitante: Ana Souza · Recorrente: sim · Série: #50 · Ocorrências: 4",
		);
	});

	it("mostra o número quando o nome não veio", () => {
		expect(formatAuditDetails({ nome: "Consultório 3", setorId: 2 })).toBe(
			"Nome: Consultório 3 · Setor: #2",
		);
		expect(formatAuditDetails({ salaId: 3, solicitanteId: 7 })).toBe("Sala: #3 · Solicitante: #7");
	});

	it("formata datas e horários no padrão brasileiro", () => {
		expect(
			formatAuditDetails({ horaInicio: "2026-10-05T08:00:00", horaFim: "2026-10-05T09:30:00" }),
		).toBe("Início: 05/10/2026 08:00 · Fim: 05/10/2026 09:30");
		expect(
			formatAuditDetails({
				solicitanteId: 7,
				solicitanteNome: "Ana Souza",
				dataInicio: "2026-10-01",
				dataFim: "2026-10-10",
			}),
		).toBe("Solicitante: Ana Souza · Início: 01/10/2026 · Fim: 10/10/2026");
	});

	it("traduz booleanos e o perfil", () => {
		expect(formatAuditDetails({ cancelada: false, reativado: true })).toBe(
			"Cancelada: não · Reativado: sim",
		);
		expect(formatAuditDetails({ role: "ADMIN" })).toBe("Perfil: Administrador de tecnologia");
		expect(formatAuditDetails({ role: "BASIC" })).toBe("Perfil: Básico (legado)");
		expect(formatAuditDetails({ role: "OUTRO" })).toBe("Perfil: OUTRO");
	});

	it("descreve a troca de perfil e o pedido de acesso", () => {
		expect(
			formatAuditDetails({
				usuario: "Ana Souza",
				perfilAnterior: "VIEWER",
				perfilNovo: "COORDINATOR",
			}),
		).toBe("Usuário: Ana Souza · Perfil anterior: Visualizador · Novo perfil: Coordenação");
		expect(
			formatAuditDetails({
				perfilAtual: "BASIC",
				perfilPedido: "ASSISTANT",
				motivo: "Sem vínculo",
			}),
		).toBe(
			"Perfil atual: Básico (legado) · Perfil pedido: Assistente administrativo · Motivo: Sem vínculo",
		);
	});

	it("esconde chaves da importação e valores vazios", () => {
		expect(
			formatAuditDetails({
				nome: "Pediatria",
				backfill: true,
				backfillSource: "sections",
				backfillSourceId: 4,
				actorInferred: true,
				email: "",
				role: null,
			}),
		).toBe("Nome: Pediatria");
	});

	it("mostra chaves desconhecidas como vieram", () => {
		expect(formatAuditDetails({ observacao: "Teste", constructor: "x" })).toBe(
			"observacao: Teste · constructor: x",
		);
	});
});

describe("auditDetailItems", () => {
	it("devolve lista vazia sem detalhes", () => {
		expect(auditDetailItems(null)).toEqual([]);
		expect(auditDetailItems({})).toEqual([]);
	});

	it("repete as regras do resumo, com rótulo e valor já traduzidos", () => {
		expect(
			auditDetailItems({
				salaId: 3,
				sala: "Consultório 3",
				solicitanteId: 7,
				solicitante: "Ana Souza",
				recorrente: true,
				horaInicio: "2026-10-05T08:00:00",
				role: "ADMIN",
				backfill: true,
				email: "",
			}),
		).toEqual([
			{ key: "sala", label: "Sala", value: "Consultório 3" },
			{ key: "solicitante", label: "Solicitante", value: "Ana Souza" },
			{ key: "recorrente", label: "Recorrente", value: "sim" },
			{ key: "horaInicio", label: "Início", value: "05/10/2026 08:00" },
			{ key: "role", label: "Perfil", value: "Administrador de tecnologia" },
		]);
	});

	it("mantém o número quando o nome não veio e a chave desconhecida como veio", () => {
		expect(auditDetailItems({ salaId: 3, observacao: "Teste", constructor: "x" })).toEqual([
			{ key: "salaId", label: "Sala", value: "#3" },
			{ key: "observacao", label: "observacao", value: "Teste" },
			{ key: "constructor", label: "constructor", value: "x" },
		]);
	});

	it("gera o mesmo resumo que formatAuditDetails", () => {
		const details = {
			usuario: "Ana Souza",
			perfilAnterior: "VIEWER",
			perfilNovo: "COORDINATOR",
		};
		expect(
			auditDetailItems(details)
				.map((item) => `${item.label}: ${item.value}`)
				.join(" · "),
		).toBe(formatAuditDetails(details));
	});
});
