const STORAGE_KEY = "sorteio_mensal_ciclo_v6";
    const QUANTIDADE_POR_MES = 6;
    const VALOR_PREMIO = 200;

    const FUNCIONARIOS_INICIAIS = [
      "ANDERSON",
      "AVELINO",
      "JUNIOR",
      "SILVIO",
      "GIRLENE",
      "THAIS",
      "THALITA",
      "GABRIEL",
      "CECILIA",
      "ANDRE",
      "SIMONE",
      "GEVALTO",
      "FELISBERTO",
      "JANUARIO",
      "MARCIA",
      "CARLOS",
      "LUIS",
      "GERCIVAL",
      "FRANCISCO",
      "LOPES",
      "WILSON",
      "NIVALDO",
      "JOSE SOCORRO"
    ];

    class SorteioMensal {
      constructor(state = null) {
        if (state) {
          this.funcionarios = state.funcionarios;
          this.cicloAtual = state.cicloAtual;
          this.elegiveisDoCiclo = state.elegiveisDoCiclo;
          this.excluidosProximoCiclo = state.excluidosProximoCiclo || [];
          this.historicoSorteios = state.historicoSorteios || [];
        } else {
          this.funcionarios = [...FUNCIONARIOS_INICIAIS];
          this.cicloAtual = 1;
          this.elegiveisDoCiclo = [...FUNCIONARIOS_INICIAIS];
          this.excluidosProximoCiclo = [];
          this.historicoSorteios = [];
        }
      }

      toJSON() {
        return {
          funcionarios: this.funcionarios,
          cicloAtual: this.cicloAtual,
          elegiveisDoCiclo: this.elegiveisDoCiclo,
          excluidosProximoCiclo: this.excluidosProximoCiclo,
          historicoSorteios: this.historicoSorteios,
        };
      }

      reiniciarCiclo() {
        this.cicloAtual += 1;
        const bloqueados = new Set(this.excluidosProximoCiclo);
        this.elegiveisDoCiclo = this.funcionarios.filter((f) => !bloqueados.has(f));
        this.excluidosProximoCiclo = [];
      }

      sortearMes(mesReferencia) {
        if (this.funcionarios.length < QUANTIDADE_POR_MES) {
          throw new Error(`Cadastre pelo menos ${QUANTIDADE_POR_MES} funcionários.`);
        }

        if (this.elegiveisDoCiclo.length === 0) {
          this.reiniciarCiclo();
        }

        const sorteadosDoMes = [];
        const faltaParaFecharMes = QUANTIDADE_POR_MES - this.elegiveisDoCiclo.length;

        const qtdSemRepeticao = Math.min(QUANTIDADE_POR_MES, this.elegiveisDoCiclo.length);
        for (let i = 0; i < qtdSemRepeticao; i += 1) {
          const idx = Math.floor(Math.random() * this.elegiveisDoCiclo.length);
          const [funcionario] = this.elegiveisDoCiclo.splice(idx, 1);

          sorteadosDoMes.push({
            mesReferencia,
            ciclo: this.cicloAtual,
            funcionario,
            valor: VALOR_PREMIO,
            repetidoNoCiclo: false,
          });
        }

        if (faltaParaFecharMes > 0) {
          const jaSorteadosNoCiclo = this.funcionarios.filter(
            (f) => !this.elegiveisDoCiclo.includes(f)
          );

          const nomesJaDesteMes = new Set(sorteadosDoMes.map((s) => s.funcionario));
          const candidatosRepetidos = jaSorteadosNoCiclo.filter((f) => !nomesJaDesteMes.has(f));
          const poolRepetidos = candidatosRepetidos.length > 0 ? candidatosRepetidos : jaSorteadosNoCiclo;

          const extras = Math.min(faltaParaFecharMes, poolRepetidos.length);
          for (let i = 0; i < extras; i += 1) {
            const idx = Math.floor(Math.random() * poolRepetidos.length);
            const [funcionarioRepetido] = poolRepetidos.splice(idx, 1);

            sorteadosDoMes.push({
              mesReferencia,
              ciclo: this.cicloAtual,
              funcionario: funcionarioRepetido,
              valor: VALOR_PREMIO,
              repetidoNoCiclo: true,
            });

            this.excluidosProximoCiclo.push(funcionarioRepetido);
          }
        }

        this.historicoSorteios.push(...sorteadosDoMes);

        const cicloConcluidoAgora = this.elegiveisDoCiclo.length === 0;
        const cicloRodado = this.cicloAtual;

        if (cicloConcluidoAgora) {
          this.reiniciarCiclo();
        }

        return {
          ciclo: cicloRodado,
          mesReferencia,
          sorteados: sorteadosDoMes,
          cicloConcluidoAgora,
          proximoCiclo: this.cicloAtual,
        };
      }
    }

    function carregarSistema() {
      const salvo = localStorage.getItem(STORAGE_KEY);
      if (!salvo) return new SorteioMensal();
      try {
        return new SorteioMensal(JSON.parse(salvo));
      } catch {
        return new SorteioMensal();
      }
    }

    let sistema = carregarSistema();

    function salvarSistema() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sistema.toJSON()));
    }

    function avancarMes(mesAtual) {
      const [ano, mes] = mesAtual.split("-").map(Number);
      const data = new Date(ano, mes, 1);
      return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`;
    }

    function atualizarOpcoesCiclo() {
      const select = document.getElementById("filtroCicloContagem");
      const valorAnterior = select.value;

      const ciclosExistentes = new Set([sistema.cicloAtual]);
      sistema.historicoSorteios.forEach((h) => ciclosExistentes.add(h.ciclo));

      const ciclosOrdenados = [...ciclosExistentes].sort((a, b) => a - b);

      select.innerHTML =
        `<option value="todos">Todos os ciclos (Geral)</option>` +
        ciclosOrdenados
          .map(
            (c) =>
              `<option value="${c}">Ciclo ${c}${c === sistema.cicloAtual ? " (Atual)" : ""}</option>`
          )
          .join("");

      if ([...select.options].some((o) => o.value === valorAnterior)) {
        select.value = valorAnterior;
      } else {
        select.value = "todos";
      }
    }

    function renderizarContagem() {
      const filtro = document.getElementById("filtroCicloContagem").value;
      const registrosFiltrados =
        filtro === "todos"
          ? sistema.historicoSorteios
          : sistema.historicoSorteios.filter((h) => String(h.ciclo) === filtro);

      const mapa = new Map();
      sistema.funcionarios.forEach((nome) => {
        mapa.set(nome, { funcionario: nome, vezes: 0, total: 0, ciclos: new Set() });
      });

      registrosFiltrados.forEach((item) => {
        if (!mapa.has(item.funcionario)) {
          mapa.set(item.funcionario, {
            funcionario: item.funcionario,
            vezes: 0,
            total: 0,
            ciclos: new Set(),
          });
        }
        const entry = mapa.get(item.funcionario);
        entry.vezes += 1;
        entry.total += item.valor;
        entry.ciclos.add(`C${item.ciclo}`);
      });

      const listaOrdenada = [...mapa.values()].sort(
        (a, b) => b.vezes - a.vezes || a.funcionario.localeCompare(b.funcionario, "pt-BR")
      );

      const tbodyContagem = document.getElementById("tabelaContagem");
      tbodyContagem.innerHTML = listaOrdenada
        .map((row) => {
          const classeBadge =
            row.vezes === 0 ? "badge-count zero" : row.vezes > 1 ? "badge-count multi" : "badge-count";
          const ciclosTexto = row.ciclos.size > 0 ? [...row.ciclos].join(", ") : "—";
          return `
            <tr>
              <td><strong>${row.funcionario}</strong></td>
              <td><span class="${classeBadge}">${row.vezes}x</span></td>
              <td class="muted">${ciclosTexto}</td>
              <td>${row.total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
            </tr>
          `;
        })
        .join("");
    }

    function renderizar() {
      document.getElementById("statCiclo").textContent = sistema.cicloAtual;
      document.getElementById("statTotal").textContent = sistema.funcionarios.length;
      document.getElementById("statElegiveis").textContent = sistema.elegiveisDoCiclo.length;
      document.getElementById("countElegiveis").textContent = sistema.elegiveisDoCiclo.length;

      const totalPremios = sistema.historicoSorteios.reduce((acc, item) => acc + item.valor, 0);
      document.getElementById("statPremios").textContent =
        totalPremios.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

      const listaElegiveis = document.getElementById("listaElegiveis");
      listaElegiveis.innerHTML = sistema.elegiveisDoCiclo
        .map((nome) => `<span class="pill">${nome}</span>`)
        .join("");

      atualizarOpcoesCiclo();
      renderizarContagem();

      const tbody = document.getElementById("tabelaHistorico");
      if (sistema.historicoSorteios.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="muted">Nenhum sorteio realizado ainda.</td></tr>`;
      } else {
        tbody.innerHTML = [...sistema.historicoSorteios]
          .reverse()
          .map(
            (item) => `
            <tr>
              <td>${item.mesReferencia}</td>
              <td>Ciclo ${item.ciclo}</td>
              <td><strong>${item.funcionario}</strong></td>
              <td>R$ ${item.valor},00</td>
              <td>${
                item.repetidoNoCiclo
                  ? '<span class="badge-extra">Extra (fora no próx. ciclo)</span>'
                  : "Regular"
              }</td>
            </tr>`
          )
          .join("");
      }
    }

    const inputMes = document.getElementById("mesReferencia");
    const hoje = new Date();
    inputMes.value = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}`;

    document.getElementById("filtroCicloContagem").addEventListener("change", renderizarContagem);

    document.getElementById("btnSortear").addEventListener("click", () => {
      const mes = inputMes.value;
      if (!mes) {
        alert("Selecione o mês de referência.");
        return;
      }

      try {
        const resultado = sistema.sortearMes(mes);
        salvarSistema();
        renderizar();

        const box = document.getElementById("ultimoResultado");
        const itensHtml = resultado.sorteados
          .map(
            (s) =>
              `<li><strong>${s.funcionario}</strong> — R$ ${s.valor},00 ${
                s.repetidoNoCiclo
                  ? '<span class="badge-extra">Extra de fechamento (excluído do Ciclo ' +
                    resultado.proximoCiclo +
                    ")</span>"
                  : ""
              }</li>`
          )
          .join("");

        const avisoCiclo = resultado.cicloConcluidoAgora
          ? `<p style="margin:10px 0 0; font-weight:600;">Ciclo ${resultado.ciclo} concluído! O Ciclo ${resultado.proximoCiclo} já foi iniciado automaticamente (${sistema.elegiveisDoCiclo.length} elegíveis).</p>`
          : "";

        box.innerHTML = `
          <div class="result-box">
            <h3>Sorteados de ${resultado.mesReferencia} (Ciclo ${resultado.ciclo})</h3>
            <ul>${itensHtml}</ul>
            ${avisoCiclo}
          </div>
        `;

        inputMes.value = avancarMes(mes);
      } catch (err) {
        alert(err.message);
      }
    });

    document.getElementById("btnResetar").addEventListener("click", () => {
      if (!confirm("Apagar todo o histórico e reiniciar do Ciclo 1?")) return;
      localStorage.removeItem(STORAGE_KEY);
      sistema = new SorteioMensal();
      document.getElementById("ultimoResultado").innerHTML = "";
      renderizar();
    });

    document.getElementById("btnExportar").addEventListener("click", () => {
      if (sistema.historicoSorteios.length === 0) {
        alert("Não há histórico para exportar.");
        return;
      }
      const linhas = ["Mes;Ciclo;Funcionario;Valor;Tipo"];
      sistema.historicoSorteios.forEach((h) => {
        linhas.push(
          `${h.mesReferencia};${h.ciclo};"${h.funcionario}";${h.valor};${
            h.repetidoNoCiclo ? "Extra (excluido proximo ciclo)" : "Regular"
          }`
        );
      });
      const blob = new Blob([linhas.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "historico-sorteio-mensal.csv";
      a.click();
      URL.revokeObjectURL(url);
    });

    renderizar();
