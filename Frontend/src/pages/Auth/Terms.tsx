
import { Link } from "react-router-dom";
import "../../css/terms.css";

export default function Terms() {
  return (
    <main className="terms-page">
      <div className="terms-container">
        <header className="terms-header">
          <Link to="/register" className="terms-back">
            Volver al registro
          </Link>

          <span className="terms-eyebrow">
            RASTREO AMBIENTAL
          </span>

          <h1>Términos y Condiciones de Uso</h1>

          <p className="terms-subtitle">
            Condiciones para el acceso y utilización de la plataforma
            de monitoreo inteligente de residuos sólidos.
          </p>

          <div className="terms-meta">
            <span>Versión 1.0</span>
            <span>Última actualización: 11 de diciembre de 2026</span>
          </div>
        </header>

        <article className="terms-document">
          <section className="terms-introduction">
            <h2>Información general</h2>
            <p>
              Este documento establece las condiciones que regulan el
              acceso y uso de Rastreo Ambiental, un proyecto tecnológico
              orientado al monitoreo de la recolección de residuos sólidos,
              la consulta de información geográfica y la participación
              ciudadana.
            </p>
            <p>
              Al crear una cuenta o utilizar las funcionalidades de la
              plataforma, el usuario declara que ha tenido la oportunidad
              de leer estos términos y que comprende las condiciones
              aplicables a su utilización.
            </p>
            <p>
              Rastreo Ambiental se desarrolla como un proyecto académico.
              Su funcionamiento, disponibilidad y alcance dependen de
              los módulos que se encuentren implementados y habilitados.
            </p>
          </section>

          <section>
            <h2>1. Objeto de la plataforma</h2>
            <p>
              Rastreo Ambiental tiene como finalidad apoyar la gestión
              y el seguimiento de actividades relacionadas con la
              recolección de residuos sólidos mediante herramientas
              digitales.
            </p>
            <p>Entre sus funcionalidades se contemplan:</p>
            <ul>
              <li>
                Consulta de puntos de reciclaje y su información
                disponible.
              </li>
              <li>
                Visualización de rutas y zonas relacionadas con la
                recolección.
              </li>
              <li>
                Seguimiento de la ubicación de vehículos autorizados,
                cuando el módulo GPS se encuentre habilitado.
              </li>
              <li>
                Registro y consulta de reportes ciudadanos.
              </li>
              <li>
                Gestión de información operativa por parte de los
                usuarios autorizados.
              </li>
              <li>
                Consulta de notificaciones, novedades y horarios,
                según las funcionalidades disponibles.
              </li>
            </ul>
          </section>

          <section>
            <h2>2. Registro y creación de cuentas</h2>
            <p>
              Para acceder a las funcionalidades que requieren
              autenticación, el usuario debe completar el formulario
              de registro con información veraz, actualizada y
              suficiente para la finalidad del servicio.
            </p>
            <p>
              Durante el registro se podrán solicitar datos como
              nombre, apellido, correo electrónico, teléfono y
              dirección. Dependiendo del perfil seleccionado,
              podrán solicitarse datos adicionales.
            </p>
            <p>
              El usuario es responsable de revisar la información
              suministrada y solicitar su corrección cuando
              identifique errores.
            </p>
            <p>
              La creación de una cuenta no significa que el usuario
              obtenga automáticamente permisos administrativos ni
              acceso a funcionalidades restringidas.
            </p>
          </section>

          <section>
            <h2>3. Tipos de usuario y permisos</h2>
            <p>
              La plataforma contempla perfiles con diferentes
              responsabilidades y niveles de acceso:
            </p>

            <div className="terms-role">
              <h3>Ciudadano</h3>
              <p>
                Puede consultar la información habilitada para la
                ciudadanía y registrar reportes relacionados con
                situaciones de recolección de residuos.
              </p>
            </div>

            <div className="terms-role">
              <h3>Funcionario</h3>
              <p>
                Puede consultar y gestionar la información operativa
                que corresponda a los permisos asignados a su cuenta.
              </p>
            </div>

            <div className="terms-role">
              <h3>Conductor</h3>
              <p>
                Puede acceder a las herramientas operativas autorizadas,
                incluyendo las funciones de ruta y GPS cuando estén
                disponibles y habilitadas.
              </p>
            </div>

            <div className="terms-role">
              <h3>Administrador</h3>
              <p>
                Es un perfil de acceso restringido encargado de
                administrar usuarios, configuraciones y módulos
                autorizados del sistema.
              </p>
            </div>

            <p>
              Los permisos se asignan de acuerdo con el rol y las
              autorizaciones configuradas. Ningún usuario debe intentar
              acceder a módulos, registros o información que no le
              correspondan.
            </p>
          </section>

          <section>
            <h2>4. Uso adecuado de la plataforma</h2>
            <p>
              El usuario se compromete a utilizar Rastreo Ambiental
              de manera responsable y exclusivamente para los fines
              relacionados con sus funcionalidades.
            </p>
            <p>En particular, se compromete a:</p>
            <ul>
              <li>
                Proporcionar información correcta y no suplantar la
                identidad de otras personas.
              </li>
              <li>
                No registrar reportes deliberadamente falsos,
                engañosos o ajenos al propósito del sistema.
              </li>
              <li>
                No alterar, eliminar ni manipular información sin
                autorización.
              </li>
              <li>
                No intentar vulnerar los mecanismos de autenticación
                o seguridad.
              </li>
              <li>
                No utilizar la información de otros usuarios para
                fines distintos a los autorizados.
              </li>
              <li>
                Mantener un comportamiento respetuoso en las
                interacciones realizadas mediante la plataforma.
              </li>
            </ul>
          </section>

          <section>
            <h2>5. Credenciales y seguridad de la cuenta</h2>
            <p>
              Las credenciales de acceso son personales. El usuario
              debe mantener la confidencialidad de su contraseña y
              evitar compartirla con terceros.
            </p>
            <p>
              Si sospecha que otra persona ha accedido a su cuenta,
              debe informar la situación a través del canal de
              contacto que establezca el responsable de la plataforma.
            </p>
            <p>
              El sistema podrá aplicar medidas de protección,
              restricciones o suspensión de acceso cuando existan
              indicios de uso indebido, suplantación o riesgos
              para la seguridad de la información.
            </p>
          </section>

          <section>
            <h2>6. Reportes ciudadanos</h2>
            <p>
              Los reportes tienen como propósito comunicar situaciones
              relacionadas con la recolección de residuos sólidos,
              tales como posibles incumplimientos de rutas o novedades
              observadas en el servicio.
            </p>
            <p>
              El usuario debe procurar que la información registrada
              sea clara, pertinente y basada en hechos que pueda
              describir de buena fe.
            </p>
            <p>
              El envío de un reporte no garantiza una atención
              inmediata, una respuesta dentro de un plazo determinado
              ni la ejecución automática de una actividad de
              recolección.
            </p>
            <p>
              La revisión y gestión de los reportes dependerá de
              los responsables autorizados y de la disponibilidad
              de los módulos correspondientes.
            </p>
          </section>

          <section>
            <h2>7. Geolocalización y seguimiento GPS</h2>
            <p>
              Algunas funcionalidades pueden utilizar información
              geográfica para representar puntos de reciclaje,
              rutas, zonas y ubicaciones de vehículos vinculados
              a las actividades de recolección.
            </p>
            <p>
              Cuando el seguimiento GPS esté habilitado, podrán
              registrarse datos de ubicación del vehículo durante
              la operación autorizada. Esta información se utilizará
              para apoyar el seguimiento de rutas y la consulta
              operativa correspondiente.
            </p>
            <p>
              La disponibilidad y precisión de los datos pueden
              verse afectadas por la conexión a internet, los
              permisos del dispositivo, la señal GPS y las
              condiciones técnicas del servicio.
            </p>
            <p>
              La ubicación mostrada en el mapa es informativa y
              puede presentar retrasos o diferencias frente a la
              ubicación real. No debe considerarse una garantía
              de llegada, atención o prestación del servicio.
            </p>
          </section>

          <section>
            <h2>8. Protección de datos personales</h2>
            <p>
              La información personal suministrada durante el
              registro o mediante el uso de la plataforma debe
              tratarse de acuerdo con la normativa colombiana
              aplicable en materia de protección de datos
              personales, especialmente la Ley 1581 de 2012 y
              sus disposiciones reglamentarias.
            </p>
            <p>
              Los datos podrán utilizarse para finalidades
              relacionadas con:
            </p>
            <ul>
              <li>
                Crear, identificar y administrar las cuentas
                de usuario.
              </li>
              <li>
                Gestionar la autenticación y los permisos de acceso.
              </li>
              <li>
                Registrar y dar seguimiento a reportes y novedades.
              </li>
              <li>
                Gestionar las actividades operativas relacionadas
                con los roles autorizados.
              </li>
              <li>
                Mantener la seguridad, trazabilidad y funcionamiento
                de la plataforma.
              </li>
            </ul>
            <p>
              El tratamiento de datos personales requiere la
              información y autorización que corresponda conforme
              a la ley. La aceptación de estos términos no reemplaza
              la autorización específica para el tratamiento de
              datos personales ni la política de tratamiento de
              información.
            </p>
            <p>
              El titular podrá ejercer los derechos de conocer,
              actualizar y rectificar sus datos, solicitar prueba
              de la autorización, conocer el uso dado a su
              información y presentar consultas o reclamos por
              los canales que establezca el responsable del
              tratamiento.
            </p>
            <p>
              Antes de utilizar la plataforma en un entorno real,
              deberán publicarse la política de tratamiento de
              datos personales y los datos de identificación y
              contacto del responsable correspondiente.
            </p>
          </section>

          <section>
            <h2>9. Información y servicios de terceros</h2>
            <p>
              Algunas funciones pueden depender de servicios
              tecnológicos externos, como proveedores de mapas,
              alojamiento, conectividad o infraestructura.
            </p>
            <p>
              La disponibilidad de dichos servicios puede afectar
              temporalmente la visualización de mapas, la consulta
              de información o el funcionamiento de determinados
              módulos.
            </p>
            <p>
              Cuando se utilicen servicios de terceros, su
              funcionamiento también podrá estar sujeto a las
              condiciones y políticas propias de sus proveedores.
            </p>
          </section>

          <section>
            <h2>10. Disponibilidad y limitaciones</h2>
            <p>
              Rastreo Ambiental es un proyecto sujeto a procesos
              de desarrollo, pruebas, mantenimiento y actualización.
              Por esta razón, algunas funcionalidades pueden
              encontrarse limitadas, suspendidas o pendientes
              de integración.
            </p>
            <p>
              La plataforma no garantiza disponibilidad permanente,
              ausencia total de errores ni actualización instantánea
              de la información geográfica u operativa.
            </p>
            <p>
              La información presentada debe interpretarse de
              acuerdo con su finalidad informativa y con el estado
              de funcionamiento de cada módulo.
            </p>
          </section>

          <section>
            <h2>11. Propiedad intelectual</h2>
            <p>
              Los elementos propios de Rastreo Ambiental, incluyendo
              su nombre, identidad gráfica, diseño, documentación
              y desarrollos de software, se encuentran sujetos
              a las normas aplicables sobre propiedad intelectual
              y a las condiciones de uso o licenciamiento que
              correspondan.
            </p>
            <p>
              El usuario no está autorizado para copiar, modificar,
              distribuir o utilizar elementos protegidos de la
              plataforma fuera de los usos permitidos por sus
              respectivos titulares.
            </p>
          </section>

          <section>
            <h2>12. Restricción o suspensión de cuentas</h2>
            <p>
              El acceso podrá ser restringido cuando se identifiquen
              incumplimientos de estos términos, uso no autorizado
              de la información, intentos de vulnerar la seguridad
              o actividades que afecten el funcionamiento de la
              plataforma.
            </p>
            <p>
              Cuando corresponda, se deberán establecer mecanismos
              para informar al usuario sobre la medida adoptada
              y permitir la revisión de la situación, respetando
              las disposiciones legales aplicables.
            </p>
          </section>

          <section>
            <h2>13. Modificaciones de los términos</h2>
            <p>
              Estos términos podrán actualizarse cuando existan
              cambios en las funcionalidades, condiciones de uso
              o disposiciones normativas aplicables.
            </p>
            <p>
              La versión vigente deberá estar disponible para
              consulta. Cuando una modificación requiera una
              nueva aceptación, esta deberá solicitarse mediante
              un mecanismo adecuado.
            </p>
          </section>

          <section>
            <h2>14. Legislación aplicable</h2>
            <p>
              Estos términos se interpretarán de conformidad
              con las leyes de la República de Colombia, en
              especial las disposiciones aplicables sobre
              protección de datos personales, comercio
              electrónico y demás normas relacionadas con
              el uso de servicios digitales.
            </p>
          </section>

          <section className="terms-contact">
            <h2>15. Responsable y contacto</h2>
            <p>
              Para una implementación real, esta sección debe
              identificar a la persona natural o jurídica que
              actúe como responsable de la plataforma y del
              tratamiento de los datos personales.
            </p>
            <ul>
              <li>
                <strong>Responsable:</strong> [Completar nombre o
                razón social].
              </li>
              <li>
                <strong>Correo de contacto:</strong> [Completar
                correo institucional].
              </li>
              <li>
                <strong>Dirección:</strong> [Completar dirección
                de contacto, si corresponde].
              </li>
            </ul>
            <p className="terms-note">
              Estos datos deben completarse y verificarse antes
              de habilitar el tratamiento de información personal
              en un entorno de producción.
            </p>
          </section>

          <footer className="terms-footer">
            <p>
              Rastreo Ambiental — Monitoreo Inteligente de
              Residuos Sólidos.
            </p>
            <p>
              Documento correspondiente a la versión 1.0
              de los términos de uso del proyecto.
            </p>
            <Link to="/register" className="terms-return">
              Regresar al registro
            </Link>
          </footer>
        </article>
      </div>
    </main>
  );
}
