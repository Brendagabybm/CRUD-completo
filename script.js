// static/script.js

document.addEventListener('DOMContentLoaded', () => {
    const tabelaBody = document.querySelector('#tabela-produtos tbody');
    const formProduto = document.getElementById('form-produto');
    const produtoIdInput = document.getElementById('produto-id');
    const nomeInput = document.getElementById('nome');
    const quantidadeInput = document.getElementById('quantidade');
    const precoInput = document.getElementById('preco');
    const submitBtn = document.getElementById('submit-btn');
    const cancelarBtn = document.getElementById('cancelar-btn');

    // Função para buscar e renderizar a lista de produtos
    async function listarProdutos() {
        try {
            const response = await fetch('/api/produtos');
            if (!response.ok) throw new Error('Erro ao buscar produtos');
            const produtos = await response.json();

            tabelaBody.innerHTML = ''; // Limpa a tabela

            produtos.forEach(produto => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${produto.id}</td>
                    <td>${produto.nome}</td>
                    <td>${produto.quantidade}</td>
                    <td>R$ ${produto.preco.toFixed(2).replace('.', ',')}</td>
                    <td>
                        <button class="acao-btn editar-btn" data-id="${produto.id}">Editar</button>
                        <button class="acao-btn excluir-btn" data-id="${produto.id}">Excluir</button>
                    </td>
                `;
                tabelaBody.appendChild(tr);
            });

        } catch (error) {
            console.error('Erro na listagem:', error);
            alert('Não foi possível carregar o estoque.');
        }
    }

    // --- Manipulação do Formulário (Adicionar/Atualizar) ---

    formProduto.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = produtoIdInput.value;
        const nome = nomeInput.value;
        const quantidade = parseInt(quantidadeInput.value);
        const preco = parseFloat(precoInput.value);

        const dados = { nome, quantidade, preco };

        let url = '/api/produtos';
        let method = 'POST';

        // Verifica se está em modo de edição
        if (id) {
            url = `/api/produtos/${id}`;
            method = 'PUT';
        }

        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dados),
            });

            if (!response.ok) throw new Error(`Falha na operação (${method})`);

            // Limpa e reseta o formulário
            resetarFormulario();
            // Atualiza a lista de produtos
            listarProdutos();

        } catch (error) {
            console.error('Erro ao salvar produto:', error);
            alert('Erro ao salvar o produto. Verifique os dados.');
        }
    });
    
    // Função para resetar o formulário após a operação
    function resetarFormulario() {
        formProduto.reset();
        produtoIdInput.value = '';
        submitBtn.textContent = 'Adicionar Produto';
        cancelarBtn.style.display = 'none';
        document.querySelector('h2').textContent = 'Cadastrar Produto';
    }

    // --- Delegação de Eventos na Tabela (Editar e Excluir) ---

    tabelaBody.addEventListener('click', (e) => {
        const target = e.target;
        const id = target.dataset.id;

        if (target.classList.contains('excluir-btn')) {
            if (confirm('Tem certeza que deseja excluir este produto?')) {
                excluirProduto(id);
            }
        } else if (target.classList.contains('editar-btn')) {
            carregarParaEdicao(id);
        }
    });
    
    cancelarBtn.addEventListener('click', resetarFormulario);

    // Função para carregar dados para edição
    async function carregarParaEdicao(id) {
        try {
            const response = await fetch(`/api/produtos`);
            const produtos = await response.json();
            const produto = produtos.find(p => p.id == id);

            if (produto) {
                // Preenche os campos do formulário
                produtoIdInput.value = produto.id;
                nomeInput.value = produto.nome;
                quantidadeInput.value = produto.quantidade;
                precoInput.value = produto.preco;

                // Altera o estado do formulário
                document.querySelector('h2').textContent = 'Editar Produto';
                submitBtn.textContent = 'Salvar Alterações';
                cancelarBtn.style.display = 'inline';
            }
        } catch (error) {
            console.error('Erro ao buscar produto para edição:', error);
        }
    }

    // Função para excluir produto
    async function excluirProduto(id) {
        try {
            const response = await fetch(`/api/produtos/${id}`, {
                method: 'DELETE',
            });

            if (response.status === 204) {
                // Sucesso na exclusão (204 No Content)
                listarProdutos();
            } else if (response.status === 404) {
                 alert('Produto não encontrado.');
            } else {
                const erro = await response.json();
                throw new Error(erro.mensagem || 'Falha na exclusão');
            }

        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            alert('Erro ao excluir o produto.');
        }
    }

    // Chama a função de listagem ao carregar a página
    listarProdutos();
});