let loaderItem = $("#loaderList");
let loaderItemArray = loaderItem.children();
let auraSpan = $("#auraSpan");
let nivelSpan = $("#nivelSpan");
let footer = $("footer");
footer.toggleClass("d-none");
save = {
    nivel: 1,
    aura: 0,
    dicasCompradas: []
}
let dicaNivel = "";

function addItemLoader(title) {
    loaderItem.append(`
        <div class="d-flex justify-content-between ">
          <p class="m-0 lh-lg">${title}</p>
          <div class="spinner-border mx-2 text-primary" id="loader" role="status"></div>
        </div>
  `)
    loaderItemArray = loaderItem.children();
}
function lastItemError() {
    let lastItem = loaderItemArray.last();
    lastItem.find("#loader").attr("class", "fs-4");
    lastItem.find("#loader").html(`<i class=" mx-2 bi bi-x-circle text-danger"></i>`);
}
function lastItemSuccess() {
    let lastItem = loaderItemArray.last();
    lastItem.find("#loader").attr("class", "fs-4");
    lastItem.find("#loader").html(`<i class=" mx-2 bi bi-check-circle text-success"></i>`);
}
$(function () {


    async function verificaLogin() {
        try {
            addItemLoader("Verificando Login...");

            const data = await $.get("../../naoeindex/verificaLogin.php");

            if (data === "1") {
                lastItemSuccess();
                return true;
            } else {
                loaderItem.append(`
    <a class="btn btn-dark mt-3 btn-sm fadein" href="javascript:history.back()">Fazer Login</a>
      `)
                lastItemError();
                return false;
            }
        } catch (error) {

            lastItemError();
            console.error("Erro na verificação de login:", error);
            return false;
        }
    }

    async function carregandoDados() {
        try {
            addItemLoader("Carregando Dados...");

            let data = await $.getJSON("bdcicada.php");
            if (data.dados === "Usuario Criado") {
                lastItemSuccess();
                return true;
            } else {
                console.log(data.dados.nivel);
                lastItemSuccess();
                save = data.dados;
                if (save.dicasCompradas[save.nivel] == true) {
                    $.get("dica.php", {},
                        function (data, textStatus, jqXHR) {
                            dicaNivel = data.dica;
                        },
                        "json",
                    );
                }
                return true;
            }
        } catch (error) {
            lastItemError();
            console.error("Erro ao carregar dados:", error);
            return false;
        }
    }

    async function iniciarJogo() {
        const etapas = [verificaLogin, carregandoDados];

        for (let etapa of etapas) {
            let ok = await etapa();
            if (!ok) {
                // Se der erro, interrompe o fluxo
                return;
            }
        }

        // Se todas passarem
        addItemLoader("Tudo pronto, iniciando o jogo!");
        loaderItem.remove();

        videoAnimation()
    }
iniciarJogo()


function buscarNivel(nivel) {
    return $.getJSON("getNivelLink.php", { nivel: nivel });
}

// 2. Adapta o wordflick (que usa callback) pra funcionar com await
function esperarWordflick(palavras) {
    return new Promise((resolve) => {
        wordflick(palavras, resolve);
    });
}

// 3. SÓ cuida da animação da tela de transição
async function tocarAnimacao(nivel, aura) {
    if ($("#conteudo").is(":visible")) {
        await $("#conteudo").fadeOut(1000).promise();
        await $(".ani").fadeIn(100).promise();
    }

    await esperarWordflick(["Nivel " + nivel, "Aura: " + aura]);
    await $(".ani").fadeOut(1000).promise();
}

// 4. SÓ coloca o conteúdo e atualiza os textos na tela
function renderizarNivel(nivel, dados) {
    footer.removeClass("d-none");
    nivelSpan.text("nivel " + nivel);
    auraSpan.text(save.aura);

    if (save.dicasCompradas[nivel] == true) {
        $("#footer").find("button").html(dicaNivel);
    }
    if (save.fim) {
        alert("Parabens, você chegou ao fim do Cicada 2469!");
    }

    document.title = dados.titulo || "Cicada 2469";

const $mesa = $('<div id="mesa"></div>').append(criarEvidenciasDoHtml(dados.conteudo));

$("#conteudo")
    .empty()
    .addClass("quadro-cortica")
    .append($mesa);
}

// 5. Coordena tudo: animação e requisição rodam AO MESMO TEMPO
async function videoAnimation() {
    try {
        const nivel = String(save.nivel);

        const [dados] = await Promise.all([buscarNivel(nivel),tocarAnimacao(save.nivel, save.aura)]);

        if (dados.conteudo) {
            renderizarNivel(nivel, dados);
            $("#conteudo").fadeIn(400);
        } else {
            console.error("Erro ao obter o conteúdo do nível.");
        }
    } catch (erro) {
        console.error("Falha ao carregar o nível:", erro);
    }
}


var part,
    i = 0,
    offset = 0,
    forwards = true,
    skip_count = 0,
    skip_delay = 15,
    speed = 50;//100
var wordflick = function (words, callback) {
    let len = words.length
    let letrinhas = setInterval(function () {
        if (forwards) {
            if (offset >= words[i].length) {
                ++skip_count;
                if (skip_count == skip_delay) {
                    forwards = false;
                    skip_count = 0;
                }
            }
        }
        else {
            if (offset == 0) {
                forwards = true;
                i++;
                offset = 0;
                if (i >= len) {
                    i = 0;
                    clearInterval(letrinhas);

                    if (callback) callback();
                }
            }
        }
        part = words[i].substr(0, offset);
        if (skip_count == 0) {
            if (forwards) {
                offset++;
            }
            else {
                offset--;
            }
        }
        $('.word').text(part);
    }, speed);
};

    function comprarDica() {
        if (save.dicasCompradas[save.nivel] == true) {
            alert('A dica é : ' + dicaNivel);
            return;
        }
        $.get("dica.php", {},
            async function (data, textStatus, jqXHR) {
                if (data.dica) {
                    dicaNivel = data.dica;
                    let ok = await carregandoDados()
                    if (ok) {
                        carregarniveljquery(String(save.nivel))
                    }
                }
            },
            "json",
        ).fail(function (jqXHR) {
            if (400 === jqXHR.status) {
                alert("Dica não encontrada.");
            }
        });

    }

        $("#code").on("change", function () {

        let code = $(this).val();
        $(this).val("");

        $.post("bdcicada.php", { code: code },
            function (data, textStatus, jqXHR) {

                if (data.Check == true) {
                    save = data.Save
                    if (save.fim) {
                        $("#conteudo").append(`VOCE PASSOU TODOS OS NIVEIS 🎆🎆🎆`);
                    } else {
                        //videoAnimation()
                    }
                }
                if (data.Check == false) {
                    alert("Codigo invalido");
                }

                if (data.Save?.fim) {
                    save.fim = true;
                } else {
                    save.fim = false;
                }
            },
            "json"
        );

    })
    $("#footer").find("button").on("click", comprarDica);
    
    function criarEvidenciasDoHtml(html) {
    const $temp = $("<div>").html(html);
    const cartoes = [];

    console.log($temp.children())
    $temp.children().each(function (i) {
        const $el = $(this);

        if ($el.is("title, meta, link, style, script")) {
            return;
        }

//papel de evidencia
        const $cartao = $("<div>").addClass("evidencia");

        if ($el.is("img")) {
            $cartao.addClass("evidencia-foto");
            $el.attr("draggable", false);
        } else if ($el.is("p, h1, h2, h3, h4, h5, h6")) {
            $cartao.addClass("evidencia-nota");
        }

        // Espalha os papéis inicialmente pra não nascerem empilhados no (0,0)
        const coluna = i % 3;
        const linha = Math.floor(i / 3);
        const rotacao = (Math.random() * 8 - 4).toFixed(1); // gira entre -4deg e +4deg

        $cartao.css({
            left: (40 + coluna * 260) + "px",
            top: (40 + linha * 220) + "px",
            transform: `rotate(${rotacao}deg)`
        });

        $cartao.append($el);
        cartoes.push($cartao);
    });
    return cartoes;
    }

})
let zoom = 1;
let panX = 0;
let panY = 0;
ativarCamera()
ativarArrasteNoQuadro()
    function ativarArrasteNoQuadro() {
    let $cartaoAtual = null;
    let offsetX = 0;
    let offsetY = 0;
    let maiorZ = 10;

    // 1. Clicou/segurou em qualquer .evidencia dentro do #conteudo
    $("#conteudo").on("pointerdown", ".evidencia", function (e) {
        $cartaoAtual = $(this);
        this.setPointerCapture(e.pointerId);

        maiorZ++;
        $cartaoAtual.css("z-index", maiorZ).addClass("arrastando");

        // Guarda onde o mouse começou e onde a foto estava
        startMouseX = e.clientX;
        startMouseY = e.clientY;
        startLeft = parseFloat($cartaoAtual.css("left")) || 0;
        startTop = parseFloat($cartaoAtual.css("top")) || 0;
    });

$(document).on("pointermove", function (e) {
        if (!$cartaoAtual) return;

        let novoLeft = startLeft + (e.clientX - startMouseX) / zoom;
        let novoTop = startTop + (e.clientY - startMouseY) / zoom;

        // Agora o limite é o tamanho do quadro (#mesa), não da tela!
        const maxLeft = $("#mesa").innerWidth() - $cartaoAtual.outerWidth();
        const maxTop = $("#mesa").innerHeight() - $cartaoAtual.outerHeight();

        novoLeft = Math.max(0, Math.min(novoLeft, maxLeft));
        novoTop = Math.max(0, Math.min(novoTop, maxTop));

        $cartaoAtual.css({
            left: novoLeft + "px",
            top: novoTop + "px"
        });
    });

    // 3. Soltou o mouse/dedo
    $(document).on("pointerup pointercancel", function () {
        if (!$cartaoAtual) return;

        $cartaoAtual.removeClass("arrastando");
        $cartaoAtual = null;
    });
}



function atualizarCamera() {
    $("#mesa").css("transform", `translate(${panX}px, ${panY}px) scale(${zoom})`);
}

function ativarCamera() {
    let arrastandoFundo = false;
    let inicioX = 0;
    let inicioY = 0;

    // 1. Arrastar o fundo (Pan)
    $("#conteudo").on("pointerdown", function (e) {
        // Se clicou em uma evidência, NÃO arrasta o fundo (deixa o arraste da foto agir)
        if ($(e.target).closest(".evidencia").length) return;

        arrastandoFundo = true;
        inicioX = e.clientX - panX;
        inicioY = e.clientY - panY;
        $("#conteudo").css("cursor", "grabbing");
    });

    $(document).on("pointermove", function (e) {
        if (!arrastandoFundo) return;

        panX = e.clientX - inicioX;
        panY = e.clientY - inicioY;
        atualizarCamera();
    });

    $(document).on("pointerup pointercancel", function () {
        if (!arrastandoFundo) return;
        arrastandoFundo = false;
        $("#conteudo").css("cursor", "default");
    });

    // 2. Zoom com a rodinha do mouse (mirando onde o mouse está!)
    $("#conteudo").on("wheel", function (e) {
        e.preventDefault();

        const rect = this.getBoundingClientRect();
        const mouseX = e.originalEvent.clientX - rect.left;
        const mouseY = e.originalEvent.clientY - rect.top;

        // Sobe ou desce o zoom (travado entre 0.3x e 3x usando o nosso Math.max/min!)
        const fator = e.originalEvent.deltaY < 0 ? 1.1 : 0.9;
        const novoZoom = Math.max(0.3, Math.min(zoom * fator, 3));

        // Ajusta o pan pra dar zoom exatamente no ponto onde o mouse tá apontando
        panX = mouseX - (mouseX - panX) * (novoZoom / zoom);
        panY = mouseY - (mouseY - panY) * (novoZoom / zoom);
        zoom = novoZoom;

        atualizarCamera();
    });
}