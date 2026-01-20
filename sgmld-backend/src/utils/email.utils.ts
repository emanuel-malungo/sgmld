import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";
import { ENV } from "./env.utils";

// --------------------------
// EMAIL TRANSPORTER
// --------------------------

/**
 * Configuração do transporter do Nodemailer
 * Usando Gmail SMTP
 */
const transporter: Transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false, // true para 465, false para outras portas
  auth: {
    user: ENV.EMAIL_USER || "emanuelmalungo25@gmail.com",
    pass: ENV.EMAIL_PASS || "bfgkmaznebubsgrz",
  },
});

// --------------------------
// VERIFICAR CONEXÃO
// --------------------------

/**
 * Verifica se a conexão com o servidor SMTP está funcionando
 */
export const verifyEmailConnection = async (): Promise<boolean> => {
  try {
    await transporter.verify();
    console.log("✅ Conexão com servidor de email estabelecida");
    return true;
  } catch (error) {
    console.error("❌ Erro ao conectar com servidor de email:", error);
    return false;
  }
};

// --------------------------
// TIPOS
// --------------------------

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
}

interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

// --------------------------
// FUNÇÕES DE ENVIO
// --------------------------

/**
 * Função genérica para enviar emails
 */
const sendEmail = async (options: EmailOptions): Promise<EmailResult> => {
  try {
    const info = await transporter.sendMail({
      from: `"SGMLD - Sistema de Gestão" <${ENV.EMAIL_USER || "emanuelmalungo25@gmail.com"}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    });

    console.log(`✅ Email enviado para ${options.to}: ${info.messageId}`);
    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error(`❌ Erro ao enviar email para ${options.to}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
};

/**
 * Envia email de alerta de movimentação atrasada (SGMLD)
 */
export const sendDelayedMovementAlert = async (
  email: string,
  recipientName: string,
  movementCode: string,
  origin: string,
  destination: string,
  expectedDate: string,
  daysDelayed: number
): Promise<EmailResult> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Alerta de Movimentação Atrasada - SGMLD</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
          <td style="background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">⚠️ ALERTA SGMLD</h1>
            <p style="color: #fee2e2; margin: 10px 0 0 0; font-size: 14px;">Sistema de Gestão de Material e Livro Didático</p>
          </td>
        </tr>
        
        <!-- Content -->
        <tr>
          <td style="padding: 40px 30px;">
            <h2 style="color: #dc2626; margin: 0 0 20px 0; font-size: 24px;">Movimentação Atrasada Detectada</h2>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Olá, <strong>${recipientName}</strong>!
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Uma movimentação está <strong>atrasada</strong> e requer sua atenção imediata:
            </p>
            
            <!-- Alert Box -->
            <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 20px; margin-bottom: 30px; border-radius: 4px;">
              <table width="100%" cellpadding="8" cellspacing="0">
                <tr>
                  <td style="color: #991b1b; font-weight: bold; font-size: 14px; width: 40%;">Código Rastreamento:</td>
                  <td style="color: #666666; font-size: 14px;">${movementCode}</td>
                </tr>
                <tr>
                  <td style="color: #991b1b; font-weight: bold; font-size: 14px;">Origem:</td>
                  <td style="color: #666666; font-size: 14px;">${origin}</td>
                </tr>
                <tr>
                  <td style="color: #991b1b; font-weight: bold; font-size: 14px;">Destino:</td>
                  <td style="color: #666666; font-size: 14px;">${destination}</td>
                </tr>
                <tr>
                  <td style="color: #991b1b; font-weight: bold; font-size: 14px;">Data Prevista:</td>
                  <td style="color: #666666; font-size: 14px;">${expectedDate}</td>
                </tr>
                <tr>
                  <td style="color: #991b1b; font-weight: bold; font-size: 14px;">Dias de Atraso:</td>
                  <td style="color: #dc2626; font-size: 16px; font-weight: bold;">${daysDelayed} dia(s)</td>
                </tr>
              </table>
            </div>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              <strong>Ação Necessária:</strong> Por favor, verifique o status desta movimentação e tome as medidas apropriadas para resolver o atraso.
            </p>
            
            <!-- Button -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="text-align: center; padding: 20px 0;">
                  <a href="${ENV.FRONTEND_URL}/ministry/tracking/${movementCode}" 
                     style="display: inline-block; background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(220, 38, 38, 0.4);">
                    📋 Ver Detalhes da Movimentação
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        
        <!-- Footer -->
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0 0 10px 0;">
              Este é um alerta automático do sistema SGMLD.
            </p>
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} SGMLD - Ministério da Educação. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
    ALERTA: Movimentação Atrasada
    
    Olá, ${recipientName}!
    
    Uma movimentação está atrasada:
    
    Código: ${movementCode}
    Origem: ${origin}
    Destino: ${destination}
    Data Prevista: ${expectedDate}
    Dias de Atraso: ${daysDelayed}
    
    Por favor, verifique o status desta movimentação e tome as medidas apropriadas.
    
    © ${new Date().getFullYear()} SGMLD - Ministério da Educação
  `;

  return sendEmail({
    to: email,
    subject: `⚠️ Alerta: Movimentação ${movementCode} Atrasada (${daysDelayed} dias)`,
    html,
    text,
  });
};

/**
 * Envia email de boas-vindas com credenciais para novo usuário (SGMLD)
 */
/**
 * Envia email de notificação de indisponibilidade de stock
 */
export const sendStockUnavailableEmail = async (
  email: string,
  recipientName: string,
  institutionName: string,
  disciplineName: string,
  className: string,
  quantityRequested: number,
  quantityAvailable: number
): Promise<EmailResult> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Notificação de Indisponibilidade - SGMLD</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <tr>
          <td style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">📦 SGMLD</h1>
            <p style="color: #fef3c7; margin: 10px 0 0 0; font-size: 14px;">Notificação de Pedido</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 40px 30px;">
            <h2 style="color: #d97706; margin: 0 0 20px 0; font-size: 24px;">Stock Temporariamente Indisponível</h2>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Olá, <strong>${recipientName}</strong>!
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Informamos que seu pedido não pôde ser atendido no momento devido à <strong>indisponibilidade de stock</strong>. O pedido permanecerá <strong>pendente</strong> e será atendido assim que houver disponibilidade.
            </p>
            
            <div style="background-color: #fffbeb; border-left: 4px solid #f59e0b; padding: 20px; margin-bottom: 30px; border-radius: 4px;">
              <table width="100%" cellpadding="8" cellspacing="0">
                <tr>
                  <td style="color: #92400e; font-weight: bold; font-size: 14px; width: 40%;">Instituição:</td>
                  <td style="color: #666666; font-size: 14px;">${institutionName}</td>
                </tr>
                <tr>
                  <td style="color: #92400e; font-weight: bold; font-size: 14px;">Disciplina:</td>
                  <td style="color: #666666; font-size: 14px;">${disciplineName}</td>
                </tr>
                <tr>
                  <td style="color: #92400e; font-weight: bold; font-size: 14px;">Classe:</td>
                  <td style="color: #666666; font-size: 14px;">${className}</td>
                </tr>
                <tr>
                  <td style="color: #92400e; font-weight: bold; font-size: 14px;">Quantidade Solicitada:</td>
                  <td style="color: #666666; font-size: 14px;">${quantityRequested} unidades</td>
                </tr>
                <tr>
                  <td style="color: #92400e; font-weight: bold; font-size: 14px;">Disponível:</td>
                  <td style="color: #dc2626; font-size: 14px; font-weight: bold;">${quantityAvailable} unidades</td>
                </tr>
              </table>
            </div>
            
            <div style="background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 15px; margin-bottom: 30px; border-radius: 4px;">
              <p style="color: #065f46; font-size: 14px; margin: 0; line-height: 1.6;">
                <strong>✅ Não se preocupe:</strong> Seu pedido foi escalonado automaticamente para o nível superior e você será notificado assim que for atendido.
              </p>
            </div>
          </td>
        </tr>
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} SGMLD - Ministério da Educação. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
    Stock Temporariamente Indisponível
    
    Olá, ${recipientName}!
    
    Informamos que seu pedido não pôde ser atendido no momento devido à indisponibilidade de stock.
    O pedido permanecerá pendente e será atendido assim que houver disponibilidade.
    
    Detalhes:
    - Instituição: ${institutionName}
    - Disciplina: ${disciplineName}
    - Classe: ${className}
    - Quantidade Solicitada: ${quantityRequested}
    - Disponível: ${quantityAvailable}
    
    Não se preocupe: Seu pedido foi escalonado automaticamente para o nível superior.
    
    © ${new Date().getFullYear()} SGMLD - Ministério da Educação
  `;

  return sendEmail({
    to: email,
    subject: `📦 SGMLD: Pedido Pendente - Aguardando Disponibilidade de Stock`,
    html,
    text,
  });
};

/**
 * Envia email de notificação quando pedido é aprovado
 */
export const sendRequestApprovedEmail = async (
  email: string,
  recipientName: string,
  institutionName: string,
  disciplineName: string,
  className: string,
  quantity: number,
  lotCode: string
): Promise<EmailResult> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Pedido Aprovado - SGMLD</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <tr>
          <td style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">✅ Pedido Aprovado!</h1>
            <p style="color: #d1fae5; margin: 10px 0 0 0; font-size: 14px;">SGMLD - Sistema de Gestão de Material e Livro Didático</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 40px 30px;">
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Olá, <strong>${recipientName}</strong>!
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Temos boas notícias! Seu pedido foi <strong>aprovado</strong> e um lote está a caminho da sua instituição.
            </p>
            
            <div style="background-color: #ecfdf5; border-left: 4px solid #10b981; padding: 20px; margin-bottom: 30px; border-radius: 4px;">
              <table width="100%" cellpadding="8" cellspacing="0">
                <tr>
                  <td style="color: #065f46; font-weight: bold; font-size: 14px; width: 40%;">Código do Lote:</td>
                  <td style="color: #10b981; font-size: 16px; font-weight: bold;">${lotCode}</td>
                </tr>
                <tr>
                  <td style="color: #065f46; font-weight: bold; font-size: 14px;">Destino:</td>
                  <td style="color: #666666; font-size: 14px;">${institutionName}</td>
                </tr>
                <tr>
                  <td style="color: #065f46; font-weight: bold; font-size: 14px;">Disciplina:</td>
                  <td style="color: #666666; font-size: 14px;">${disciplineName}</td>
                </tr>
                <tr>
                  <td style="color: #065f46; font-weight: bold; font-size: 14px;">Classe:</td>
                  <td style="color: #666666; font-size: 14px;">${className}</td>
                </tr>
                <tr>
                  <td style="color: #065f46; font-weight: bold; font-size: 14px;">Quantidade:</td>
                  <td style="color: #666666; font-size: 14px;">${quantity} unidades</td>
                </tr>
              </table>
            </div>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Você pode acompanhar o status da entrega através do sistema SGMLD.
            </p>
            
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="text-align: center; padding: 20px 0;">
                  <a href="${ENV.FRONTEND_URL || 'http://localhost:5173'}" 
                     style="display: inline-block; background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-size: 16px; font-weight: bold;">
                    📋 Acompanhar Entrega
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} SGMLD - Ministério da Educação. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
    Pedido Aprovado!
    
    Olá, ${recipientName}!
    
    Seu pedido foi aprovado e um lote está a caminho.
    
    Detalhes:
    - Código do Lote: ${lotCode}
    - Destino: ${institutionName}
    - Disciplina: ${disciplineName}
    - Classe: ${className}
    - Quantidade: ${quantity} unidades
    
    Acompanhe pelo sistema: ${ENV.FRONTEND_URL || 'http://localhost:5173'}
    
    © ${new Date().getFullYear()} SGMLD - Ministério da Educação
  `;

  return sendEmail({
    to: email,
    subject: `✅ SGMLD: Pedido Aprovado - Lote ${lotCode}`,
    html,
    text,
  });
};

/**
 * Envia email de notificação quando pedido é escalonado
 */
export const sendRequestEscalatedEmail = async (
  email: string,
  recipientName: string,
  institutionName: string,
  disciplineName: string,
  className: string,
  quantity: number,
  escalatedTo: string
): Promise<EmailResult> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Pedido Escalonado - SGMLD</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <tr>
          <td style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🔄 Pedido Escalonado</h1>
            <p style="color: #dbeafe; margin: 10px 0 0 0; font-size: 14px;">SGMLD - Sistema de Gestão de Material e Livro Didático</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 40px 30px;">
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Olá, <strong>${recipientName}</strong>!
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Informamos que seu pedido foi <strong>escalonado</strong> para <strong>${escalatedTo}</strong> pois não há disponibilidade no nível atual.
            </p>
            
            <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 20px; margin-bottom: 30px; border-radius: 4px;">
              <table width="100%" cellpadding="8" cellspacing="0">
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px; width: 40%;">Solicitante:</td>
                  <td style="color: #666666; font-size: 14px;">${institutionName}</td>
                </tr>
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px;">Disciplina:</td>
                  <td style="color: #666666; font-size: 14px;">${disciplineName}</td>
                </tr>
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px;">Classe:</td>
                  <td style="color: #666666; font-size: 14px;">${className}</td>
                </tr>
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px;">Quantidade:</td>
                  <td style="color: #666666; font-size: 14px;">${quantity} unidades</td>
                </tr>
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px;">Encaminhado para:</td>
                  <td style="color: #3b82f6; font-size: 14px; font-weight: bold;">${escalatedTo}</td>
                </tr>
              </table>
            </div>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Você será notificado assim que o pedido for processado pelo nível superior.
            </p>
          </td>
        </tr>
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} SGMLD - Ministério da Educação. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
    Pedido Escalonado
    
    Olá, ${recipientName}!
    
    Seu pedido foi escalonado para ${escalatedTo} pois não há disponibilidade no nível atual.
    
    Detalhes:
    - Solicitante: ${institutionName}
    - Disciplina: ${disciplineName}
    - Classe: ${className}
    - Quantidade: ${quantity} unidades
    
    Você será notificado quando o pedido for processado.
    
    © ${new Date().getFullYear()} SGMLD - Ministério da Educação
  `;

  return sendEmail({
    to: email,
    subject: `🔄 SGMLD: Pedido Escalonado para ${escalatedTo}`,
    html,
    text,
  });
};

/**
 * Envia email de boas-vindas com credenciais para novo usuário (SGMLD)
 */
export const sendWelcomeEmail = async (
  email: string,
  userName: string,
  temporaryPassword: string,
  institutionName: string
): Promise<EmailResult> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Bem-vindo ao SGMLD</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
          <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🎉 Bem-vindo ao SGMLD!</h1>
            <p style="color: #dbeafe; margin: 10px 0 0 0; font-size: 14px;">Sistema de Gestão de Material e Livro Didático</p>
          </td>
        </tr>
        
        <!-- Content -->
        <tr>
          <td style="padding: 40px 30px;">
            <h2 style="color: #1e40af; margin: 0 0 20px 0; font-size: 24px;">Sua conta foi criada!</h2>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Olá, <strong>${userName}</strong>!
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Sua conta no SGMLD foi criada com sucesso para a instituição <strong>${institutionName}</strong>. 
              Abaixo estão suas credenciais de acesso:
            </p>
            
            <!-- Credentials Box -->
            <div style="background-color: #f0f9ff; border-left: 4px solid #2563eb; padding: 20px; margin-bottom: 30px; border-radius: 4px;">
              <table width="100%" cellpadding="8" cellspacing="0">
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px; width: 40%;">Email:</td>
                  <td style="color: #666666; font-size: 14px; font-family: monospace;">${email}</td>
                </tr>
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px;">Senha Temporária:</td>
                  <td style="color: #dc2626; font-size: 16px; font-weight: bold; font-family: monospace;">${temporaryPassword}</td>
                </tr>
              </table>
            </div>
            
            <!-- Security Notice -->
            <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 15px; margin-bottom: 30px; border-radius: 4px;">
              <p style="color: #92400e; font-size: 14px; margin: 0; line-height: 1.6;">
                <strong>⚠️ Importante:</strong> Por motivos de segurança, recomendamos que você altere sua senha no primeiro acesso ao sistema.
              </p>
            </div>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              <strong>Próximos Passos:</strong>
            </p>
            
            <ol style="color: #666666; font-size: 16px; line-height: 1.8; margin: 0 0 30px 0; padding-left: 20px;">
              <li>Acesse o sistema usando o botão abaixo</li>
              <li>Faça login com suas credenciais</li>
              <li>Altere sua senha temporária por uma senha pessoal</li>
              <li>Explore as funcionalidades do sistema</li>
            </ol>
            
            <!-- Button -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="text-align: center; padding: 20px 0;">
                  <a href="${ENV.FRONTEND_URL || 'http://localhost:5173'}/login" 
                     style="display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(37, 99, 235, 0.4);">
                    🚀 Acessar SGMLD
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        
        <!-- Footer -->
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0 0 10px 0;">
              Este é um email automático do sistema SGMLD. Por favor, não responda.
            </p>
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} SGMLD - Ministério da Educação. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
    Bem-vindo ao SGMLD!
    
    Olá, ${userName}!
    
    Sua conta no SGMLD foi criada com sucesso para a instituição ${institutionName}.
    
    Credenciais de Acesso:
    Email: ${email}
    Senha Temporária: ${temporaryPassword}
    
    IMPORTANTE: Por motivos de segurança, recomendamos que você altere sua senha no primeiro acesso.
    
    Próximos Passos:
    1. Acesse o sistema em ${ENV.FRONTEND_URL || 'http://localhost:5173'}/login
    2. Faça login com suas credenciais
    3. Altere sua senha temporária
    4. Explore as funcionalidades do sistema
    
    © ${new Date().getFullYear()} SGMLD - Ministério da Educação
  `;

  return sendEmail({
    to: email,
    subject: '🎉 Bem-vindo ao SGMLD - Suas Credenciais de Acesso',
    html,
    text,
  });
};


/**
 * Envia email de notificação de novo envio/movimentação
 */
export const sendNewShipmentEmail = async (
  email: string,
  recipientName: string,
  movementCode: string,
  originName: string,
  destinationName: string,
  disciplineName: string,
  className: string,
  quantity: number,
  expectedArrival: string
): Promise<EmailResult> => {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Novo Envio de Livros - SGMLD</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <tr>
          <td style="background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">📦 Novo Envio Detectado</h1>
            <p style="color: #dbeafe; margin: 10px 0 0 0; font-size: 14px;">SGMLD - Sistema de Gestão de Material e Livro Didático</p>
          </td>
        </tr>
        <tr>
          <td style="padding: 40px 30px;">
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Olá, <strong>${recipientName}</strong>!
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Informamos que um novo lote de livros foi enviado para <strong>${destinationName}</strong> por <strong>${originName}</strong>.
            </p>
            
            <div style="background-color: #eff6ff; border-left: 4px solid #2563eb; padding: 20px; margin-bottom: 30px; border-radius: 4px;">
              <table width="100%" cellpadding="8" cellspacing="0">
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px; width: 40%;">Código Rastreamento:</td>
                  <td style="color: #2563eb; font-size: 16px; font-weight: bold;">${movementCode}</td>
                </tr>
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px;">Material:</td>
                  <td style="color: #666666; font-size: 14px;">${disciplineName} - ${className}</td>
                </tr>
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px;">Quantidade:</td>
                  <td style="color: #666666; font-size: 14px;">${quantity.toLocaleString()} unidades</td>
                </tr>
                <tr>
                  <td style="color: #1e40af; font-weight: bold; font-size: 14px;">Previsão de Chegada:</td>
                  <td style="color: #10b981; font-size: 14px; font-weight: bold;">${expectedArrival}</td>
                </tr>
              </table>
            </div>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Você pode acompanhar o status do transporte em tempo real através do portal SGMLD.
            </p>
            
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="text-align: center; padding: 20px 0;">
                  <a href="${ENV.FRONTEND_URL || 'http://localhost:5173'}" 
                     style="display: inline-block; background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(37, 99, 235, 0.4);">
                    🚚 Rastrear Envio
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} SGMLD - Ministério da Educação. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;

  const text = `
    Novo Envio Detectado - SGMLD
    
    Olá, ${recipientName}!
    
    Um novo lote de livros foi enviado para ${destinationName} por ${originName}.
    
    Detalhes:
    - Código: ${movementCode}
    - Material: ${disciplineName} - ${className}
    - Quantidade: ${quantity} unidades
    - Previsão de Chegada: ${expectedArrival}
    
    Acompanhe pelo portal SGMLD.
    
    © ${new Date().getFullYear()} SGMLD - Ministério da Educação
  `;

  return sendEmail({
    to: email,
    subject: `📦 SGMLD: Novo Envio Iniciado - ${movementCode}`,
    html,
    text,
  });
};

export default transporter;
