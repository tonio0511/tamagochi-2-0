let fome = 20
let felicidade = 80
let energia = 100
let vivo = true
let dormindo = false
let ocupado = false
let toquesSeguidos = 0

function ficarBravo() {
    ocupado = true
    felicidade = Math.max(0, felicidade - 8)
    soundExpression.mysterious.play()
    basic.showLeds(`
        # . . . #
        . # . # .
        . . . . .
        . # # # .
        # . . . #
        `)
    basic.pause(800)
    ocupado = false
}

function desenharBarra(coluna: number, valor: number) {
    let nivel = Math.round(valor / 20)
    for (let y = 0; y < nivel; y++) {
        led.plot(coluna, 4 - y)
    }
}

// A + B juntos: Mostra o gráfico de barras de status (ou revive se morreu)
input.onButtonPressed(Button.AB, function () {
    if (!vivo) {
        vivo = true
        fome = 20
        felicidade = 80
        energia = 100
        ocupado = false
        soundExpression.spring.play()
        basic.showIcon(IconNames.Heart)
        basic.pause(800)
    } else {
        ocupado = true
        basic.clearScreen()
        desenharBarra(0, 100 - fome)
        desenharBarra(2, felicidade)
        desenharBarra(4, energia)
        basic.pause(2000)
        ocupado = false
    }
})

// 1. BOTÃO A: Alimentar
input.onButtonPressed(Button.A, function () {
    if (!vivo || ocupado) return
    toquesSeguidos = 0

    if (dormindo) {
        ficarBravo()
    } else if (fome <= 5) {
        ocupado = true
        felicidade = Math.max(0, felicidade - 4)
        music.play(music.tonePlayable(147, music.beat(BeatFraction.Quarter)), music.PlaybackMode.UntilDone)
        basic.showLeds(`
            # . . . #
            . # . # .
            . . . . .
            # # # # #
            . . . . .
            `)
        basic.pause(700)
        ocupado = false
    } else {
        ocupado = true
        fome = Math.max(0, fome - 25)
        music.play(music.tonePlayable(523, music.beat(BeatFraction.Sixteenth)), music.PlaybackMode.UntilDone)
        for (let i = 0; i < 2; i++) {
            basic.showLeds(`
                . # . # .
                . . . . .
                . # # # .
                . # . # .
                . # # # .
                `)
            basic.pause(180)
            basic.showLeds(`
                . # . # .
                . . . . .
                . . . . .
                . # # # .
                . . . . .
                `)
            basic.pause(180)
        }
        ocupado = false
    }
})

// 2. BOTÃO B: Brincar
input.onButtonPressed(Button.B, function () {
    if (!vivo || ocupado) return
    toquesSeguidos = 0

    if (dormindo || energia <= 15) {
        ficarBravo()
    } else {
        ocupado = true
        felicidade = Math.min(100, felicidade + 20)
        energia = Math.max(0, energia - 8)
        soundExpression.giggle.play()
        for (let i = 0; i < 2; i++) {
            basic.showLeds(`
                . # . # .
                . . . . .
                # . . . #
                . # # # .
                . . . . .
                `)
            basic.pause(180)
            basic.showLeds(`
                . . . . .
                . # . # .
                . . . . .
                # . . . #
                . # # # .
                `)
            basic.pause(180)
        }
        ocupado = false
    }
})

// 3. LOGO SENSÍVEL AO TOQUE: Carinho (NUNCA é bloqueado por ocupado, serve para acalmar!)
input.onLogoEvent(TouchButtonEvent.Pressed, function () {
    if (!vivo) return

    if (dormindo) {
        ficarBravo()
        return
    }

    toquesSeguidos += 1
    if (toquesSeguidos > 5) {
        toquesSeguidos = 0
        ficarBravo()
    } else {
        ocupado = true
        felicidade = Math.min(100, felicidade + 15)
        soundExpression.happy.play()
        basic.showLeds(`
            # # . # #
            # # . # #
            . . . . .
            # . . . #
            . # # # .
            `)
        basic.pause(600)
        ocupado = false
    }
})

// 4. ACELERÔMETRO: Chacoalhar
input.onGesture(Gesture.Shake, function () {
    if (vivo && !ocupado) {
        ocupado = true
        felicidade = Math.max(0, felicidade - 10)
        soundExpression.slide.play()
        basic.showLeds(`
            # . . . #
            . # . # .
            . . . . .
            . # . # .
            . . # . .
            `)
        basic.pause(900)
        ocupado = false
    }
})

// Ponta-cabeça (só dispara uma vez quando vira)
input.onGesture(Gesture.LogoDown, function () {
    if (vivo && !ocupado) {
        ficarBravo()
    }
})

// 5. MICROFONE: Barulho alto dormindo
input.onSound(DetectedSound.Loud, function () {
    if (vivo && dormindo) {
        dormindo = false
        ficarBravo()
    }
})

// LOOP PRINCIPAL
basic.forever(function () {
    if (!vivo || ocupado) return

    // Sono automático no escuro
    if (input.lightLevel() < 30 && !dormindo) {
        dormindo = true
        toquesSeguidos = 0
        soundExpression.yawn.play()
    } else if (input.lightLevel() >= 30 && dormindo && energia > 20) {
        dormindo = false
        soundExpression.spring.play()
    }

    if (dormindo) {
        basic.showLeds(`
            . . . . .
            # # . # #
            . . . . .
            . . # . .
            . . . . .
            `)
        basic.pause(800)
        basic.showLeds(`
            . . . . .
            # # . # #
            . . . . .
            . # # # .
            . # . # .
            `)
        basic.pause(800)
    } else {
        if (fome >= 100 || felicidade <= 0) {
            vivo = false
            soundExpression.sad.play()
            basic.showIcon(IconNames.Skull)
        } else if (energia <= 0) {
            dormindo = true
            soundExpression.yawn.play()
        } else if (input.temperature() > 35) {
            basic.showLeds(`
                . # . # .
                . . . . .
                . # # # .
                . # . # .
                . . # . .
                `)
            music.play(music.tonePlayable(220, music.beat(BeatFraction.Eighth)), music.PlaybackMode.UntilDone)
            basic.pause(1000)
        } else if (input.temperature() < 18) {
            // NO FRIO: Treme para cima e para baixo bem rápido
            music.play(music.tonePlayable(165, music.beat(BeatFraction.Sixteenth)), music.PlaybackMode.InBackground)
            for (let i = 0; i < 6; i++) {
                basic.showLeds(`
                    . # . # .
                    . . . . .
                    . # # # .
                    . . . . .
                    . . . . .
                    `)
                basic.pause(45)
                basic.showLeds(`
                    . . . . .
                    . # . # .
                    . . . . .
                    . # # # .
                    . . . . .
                    `)
                basic.pause(45)
            }
        } else if (fome > 70) {
            basic.showLeds(`
                . # . # .
                . . . . .
                . . # . .
                . # . # .
                . . # . .
                `)
            music.play(music.tonePlayable(262, music.beat(BeatFraction.Eighth)), music.PlaybackMode.UntilDone)
            basic.pause(1000)
        } else if (energia < 25) {
            basic.showLeds(`
                . . . . .
                # # . # #
                . . . . .
                . # # # .
                . . . . .
                `)
            soundExpression.yawn.play()
            basic.pause(1200)
        } else if (felicidade < 30) {
            basic.showLeds(`
                . # . # .
                . . . . .
                . . . . .
                . # # # .
                # . . . #
                `)
            basic.pause(1000)
        } else {
            basic.showLeds(`
                . # . # .
                . . . . .
                . . . . .
                # . . . #
                . # # # .
                `)
            basic.pause(2000)
            if (!ocupado && !dormindo) {
                basic.showLeds(`
                    . . . . .
                    . . . . .
                    . . . . .
                    # . . . #
                    . # # # .
                    `)
                basic.pause(120)
            }
        }
    }
})

// Passagem do tempo (a cada 20 segundos)
loops.everyInterval(20000, function () {
    if (!vivo) return
    toquesSeguidos = 0

    if (dormindo) {
        energia = Math.min(100, energia + 15)
        fome = Math.min(100, fome + 2)
    } else {
        fome = Math.min(100, fome + 4)
        felicidade = Math.max(0, felicidade - 3)
        energia = Math.max(0, energia - 3)
    }
})
