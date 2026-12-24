package pt.marcha

import java.io.File
import org.junit.Test

class MotorTest {
    @Test fun `o motor em Kotlin faz as mesmas contas que o do site`() { comparaComOSite(File("../../testes")) }
}
