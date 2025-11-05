document.addEventListener('DOMContentLoaded', function () {
    // Elementos do DOM
    const uploadInput = document.getElementById('upload-imagem');
    const previewContainer = document.getElementById('preview-imagem');
    const btnLimpar = document.getElementById('btn-limpar');
    const btnImprimir = document.getElementById('btn-imprimir');
    
    // Textareas e contadores
    const textAreas = {
        'bio-texto': 'bio-counter',
        'comportamento-texto': 'comportamento-counter',
        'metas-texto': 'metas-counter',
        'frustracoes-texto': 'frustracoes-counter',
        'tratamento-texto': 'tratamento-counter'
    };
    
    // Inicializar contadores e eventos
    Object.keys(textAreas).forEach(textAreaId => {
        const textArea = document.getElementById(textAreaId);
        const counter = document.getElementById(textAreas[textAreaId]);
        
        // Atualizar contador
        updateCounter(textArea, counter);
        
        // Adicionar eventos - REMOVIDO autoExpand
        textArea.addEventListener('input', function() {
            updateCounter(this, counter);
            saveToLocalStorage();
        });
    });
    
    // Upload da imagem
    uploadInput.addEventListener('change', function(event) {
        const file = event.target.files[0];
        if (file && file.type.match('image.*')) {
            // Verificar tamanho do arquivo (máximo 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert('A imagem é muito grande. Por favor, selecione uma imagem menor que 5MB.');
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(e) {
                previewContainer.innerHTML = '';
                const img = document.createElement('img');
                img.src = e.target.result;
                img.alt = 'Imagem da Persona';
                previewContainer.appendChild(img);
                previewContainer.classList.add('com-imagem');
                
                // Salvar imagem no localStorage (convertida para base64)
                try {
                    localStorage.setItem('personaImage', e.target.result);
                } catch (error) {
                    console.warn('Não foi possível salvar a imagem no localStorage:', error);
                }
            };
            reader.onerror = function() {
                alert('Erro ao carregar a imagem. Tente novamente.');
            };
            reader.readAsDataURL(file);
        }
    });
    
    // Limpar tudo
    btnLimpar.addEventListener('click', function() {
        if (confirm('Tem certeza que deseja limpar todos os campos? Esta ação não pode ser desfeita.')) {
            // Limpar textareas
            Object.keys(textAreas).forEach(textAreaId => {
                document.getElementById(textAreaId).value = '';
                document.getElementById(textAreas[textAreaId]).textContent = '0';
            });
            
            // Limpar imagem
            previewContainer.innerHTML = '';
            previewContainer.classList.remove('com-imagem');
            uploadInput.value = '';
            
            // Limpar localStorage
            localStorage.removeItem('personaData');
            localStorage.removeItem('personaImage');
            
            showNotification('Todos os campos foram limpos.', 'success');
        }
    });
    
    // Imprimir - AGORA SIMULA CTRL+P
    btnImprimir.addEventListener('click', function() {
        // Validar se há conteúdo
        if (!hasContent()) {
            alert('Adicione pelo menos algumas informações antes de imprimir.');
            return;
        }
        
        // Preparar layout para impressão
        prepareForPrint();
        
        // Mostrar instruções de impressão
        //showNotification('Abrindo janela de impressão...', 'success');
        
        // Aguardar um momento para a notificação ser vista e o layout ser ajustado
        setTimeout(() => {
            // Simular o atalho Ctrl+P
            simulateCtrlP();
        }, 500);
    });
    
    // Carregar dados salvos
    loadFromLocalStorage();
    
    // Funções auxiliares
    function updateCounter(textArea, counterElement) {
        const count = textArea.value.length;
        counterElement.textContent = count;
        
        // Mudar cor se estiver perto do limite
        if (count > 350) {
            counterElement.style.color = '#e74c3c';
        } else if (count > 300) {
            counterElement.style.color = '#f39c12';
        } else {
            counterElement.style.color = '';
        }
    }
    
    function saveToLocalStorage() {
        const data = {};
        Object.keys(textAreas).forEach(id => {
            data[id] = document.getElementById(id).value;
        });
        
        try {
            localStorage.setItem('personaData', JSON.stringify(data));
        } catch (error) {
            console.warn('Não foi possível salvar os dados no localStorage:', error);
        }
    }
    
    function loadFromLocalStorage() {
        // Carregar textos
        try {
            const savedData = localStorage.getItem('personaData');
            if (savedData) {
                const data = JSON.parse(savedData);
                Object.keys(data).forEach(id => {
                    const element = document.getElementById(id);
                    if (element) {
                        element.value = data[id];
                        // Atualizar contador
                        const counterId = textAreas[id];
                        if (counterId) {
                            updateCounter(element, document.getElementById(counterId));
                        }
                    }
                });
            }
        } catch (error) {
            console.warn('Erro ao carregar dados salvos:', error);
        }
        
        // Carregar imagem
        try {
            const savedImage = localStorage.getItem('personaImage');
            if (savedImage) {
                previewContainer.innerHTML = '';
                const img = document.createElement('img');
                img.src = savedImage;
                img.alt = 'Imagem da Persona';
                previewContainer.appendChild(img);
                previewContainer.classList.add('com-imagem');
            }
        } catch (error) {
            console.warn('Erro ao carregar imagem salva:', error);
        }
    }
    
    function hasContent() {
        let hasContent = false;
        Object.keys(textAreas).forEach(id => {
            if (document.getElementById(id).value.trim() !== '') {
                hasContent = true;
            }
        });
        return hasContent || previewContainer.classList.contains('com-imagem');
    }
    
    function showNotification(message, type) {
        // Criar elemento de notificação
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Adicionar ao body
        document.body.appendChild(notification);
        
        // Mostrar notificação
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Remover após 3 segundos
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    function prepareForPrint() {
        // Garantir que o overflow esteja oculto na impressão
        document.querySelectorAll('.texto-area').forEach(textArea => {
            textArea.style.overflow = 'hidden';
        });
        
        // Adicionar classe especial para impressão
        document.body.classList.add('printing');
    }
    
    function restoreAfterPrint() {
        // Remover classe especial de impressão
        document.body.classList.remove('printing');
        
        // Restaurar overflow para auto (permite rolagem se necessário)
        document.querySelectorAll('.texto-area').forEach(textArea => {
            textArea.style.overflow = 'auto';
        });
    }
    
    // Função para simular Ctrl+P
    function simulateCtrlP() {
        try {
            // Método 1: Usando o método window.print() diretamente
            // Esta é a maneira mais confiável e funciona na maioria dos navegadores
            window.print();
            
            // Método 2: Alternativa usando KeyboardEvent (menos confiável)
            // Descomente se quiser tentar esta abordagem alternativa
            /*
            const printEvent = new KeyboardEvent('keydown', {
                key: 'p',
                code: 'KeyP',
                keyCode: 80,
                which: 80,
                ctrlKey: true,
                metaKey: true, // Para Mac (Cmd+P)
                bubbles: true,
                cancelable: true
            });
            
            document.dispatchEvent(printEvent);
            */
            
        } catch (error) {
            console.warn('Erro ao tentar abrir impressão:', error);
            // Fallback: mostrar instruções
            showNotification('Use Ctrl+P (Windows) ou Cmd+P (Mac) para imprimir', 'success');
        }
        
        // Restaurar layout após um tempo (caso o usuário cancele a impressão)
        setTimeout(restoreAfterPrint, 1000);
    }
    
    // Adicionar evento para detectar quando a impressão é cancelada
    window.addEventListener('afterprint', function() {
        restoreAfterPrint();
    });
    
    // Também adicionar um listener global para a tecla P com Ctrl
    document.addEventListener('keydown', function(event) {
        // Ctrl+P (Windows/Linux) ou Cmd+P (Mac)
        if ((event.ctrlKey || event.metaKey) && event.key === 'p') {
            event.preventDefault(); // Previne o comportamento padrão
            btnImprimir.click(); // Aciona o mesmo comportamento do botão
        }
    });
});