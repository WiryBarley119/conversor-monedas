const montoInput = document.querySelector("#monto");
const monedaSelect = document.querySelector("#moneda");
const botonBuscar = document.querySelector("#buscar");
const resultado = document.querySelector("#resultado");

let grafico;

async function obtenerMonedas() {
    try {
        const res = await fetch("https://mindicador.cl/api");
        const data = await res.json();
        return data;
    } catch (error) {
        resultado.innerHTML = `Error: ${error.message}`;
    }
}

async function convertirMoneda() {
    const monto = Number(montoInput.value);
    const moneda = monedaSelect.value;

    if (monto <= 0 || moneda === "") {
        resultado.innerHTML =
            "Ingrese un monto y seleccione una moneda";
        return;
    }

    const indicadores = await obtenerMonedas();

    if (!indicadores) {
        return;
    }

    const valorMoneda = indicadores[moneda].valor;
    const conversion = monto / valorMoneda;

    resultado.innerHTML =
        `Resultado: $${conversion.toFixed(2)}`;

    obtenerHistorial(moneda);
}

async function obtenerHistorial(moneda) {
    try {
        const res = await fetch(
            `https://mindicador.cl/api/${moneda}`
        );
        const data = await res.json();
        const ultimos10Dias =
            data.serie.slice(0, 10);
        crearGrafico(
            ultimos10Dias,
            moneda
        );
    } catch (error) {
        resultado.innerHTML =
            `Error: ${error.message}`;
    }
}

function crearGrafico(datos, moneda) {
    const ctx =
        document.querySelector("#myChart");

    const labels = datos.map((dia) => {
        return new Date(
            dia.fecha
        ).toLocaleDateString("es-CL");
    });

    const valores = datos.map((dia) => {
        return dia.valor;
    });

    if (grafico) {
        grafico.destroy();
    }

    grafico = new Chart(ctx, {
        type: "line",
        data: {
            labels: labels,

            datasets: [
                {
                    label:
                        `Historial últimos 10 días - ${moneda}`,
                    data: valores,
                    borderWidth: 1
                }
            ]
        }
    });
}

botonBuscar.addEventListener(
    "click",
    convertirMoneda
);