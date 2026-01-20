"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPasswordChangedEmail = exports.sendWelcomeEmail = exports.sendPasswordResetEmail = exports.sendVerificationEmail = exports.sendEmail = exports.verifyEmailConnection = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const env_utils_1 = require("./env.utils");
// --------------------------
// EMAIL TRANSPORTER
// --------------------------
/**
 * Configuração do transporter do Nodemailer
 * Usando Gmail SMTP
 */
const transporter = nodemailer_1.default.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false, // true para 465, false para outras portas
    auth: {
        user: env_utils_1.ENV.EMAIL_USER || "emanuelmalungo25@gmail.com",
        pass: env_utils_1.ENV.EMAIL_PASS || "bfgkmaznebubsgrz",
    },
});
// --------------------------
// VERIFICAR CONEXÃO
// --------------------------
/**
 * Verifica se a conexão com o servidor SMTP está funcionando
 */
const verifyEmailConnection = async () => {
    try {
        await transporter.verify();
        console.log("✅ Conexão com servidor de email estabelecida");
        return true;
    }
    catch (error) {
        console.error("❌ Erro ao conectar com servidor de email:", error);
        return false;
    }
};
exports.verifyEmailConnection = verifyEmailConnection;
// --------------------------
// FUNÇÕES DE ENVIO
// --------------------------
/**
 * Envia um email genérico
 */
const sendEmail = async (options) => {
    try {
        const info = await transporter.sendMail({
            from: env_utils_1.ENV.EMAIL_FROM || "EM ClinicOS <emanuelmalungo25@gmail.com>",
            to: options.to,
            subject: options.subject,
            text: options.text,
            html: options.html,
        });
        console.log(`📧 Email enviado para ${options.to}: ${info.messageId}`);
        return {
            success: true,
            messageId: info.messageId,
        };
    }
    catch (error) {
        console.error("❌ Erro ao enviar email:", error);
        return {
            success: false,
            error: error instanceof Error ? error.message : "Erro desconhecido",
        };
    }
};
exports.sendEmail = sendEmail;
// --------------------------
// TEMPLATES DE EMAIL
// --------------------------
/**
 * Envia email de verificação de conta
 */
const sendVerificationEmail = async (email, name, token) => {
    const verificationLink = `${env_utils_1.ENV.FRONTEND_URL}/verify-email?token=${token}`;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verificação de Email - EM ClinicOS</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
          <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🏥 EM ClinicOS</h1>
            <p style="color: #e0e0e0; margin: 10px 0 0 0; font-size: 14px;">Sistema de Gestão Clínica</p>
          </td>
        </tr>
        
        <!-- Content -->
        <tr>
          <td style="padding: 40px 30px;">
            <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Olá, ${name}! 👋</h2>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Bem-vindo ao <strong>EM ClinicOS</strong>! Estamos felizes em tê-lo conosco.
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Para completar seu cadastro e ativar sua conta, por favor clique no botão abaixo para verificar seu endereço de email:
            </p>
            
            <!-- Button -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="text-align: center; padding: 20px 0;">
                  <a href="${verificationLink}" 
                     style="display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);">
                    ✉️ Verificar Email
                  </a>
                </td>
              </tr>
            </table>
            
            <p style="color: #999999; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0;">
              Se o botão não funcionar, copie e cole o link abaixo no seu navegador:
            </p>
            <p style="color: #667eea; font-size: 14px; word-break: break-all; margin: 10px 0 0 0;">
              ${verificationLink}
            </p>
            
            <div style="margin-top: 30px; padding: 20px; background-color: #fff8e1; border-radius: 10px; border-left: 4px solid #ffc107;">
              <p style="color: #666666; font-size: 14px; margin: 0;">
                ⚠️ <strong>Importante:</strong> Este link expira em <strong>24 horas</strong>.
              </p>
            </div>
          </td>
        </tr>
        
        <!-- Footer -->
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0 0 10px 0;">
              Se você não criou uma conta no EM ClinicOS, ignore este email.
            </p>
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} EM ClinicOS. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
    const text = `
    Olá, ${name}!
    
    Bem-vindo ao EM ClinicOS!
    
    Para verificar seu email, acesse o link abaixo:
    ${verificationLink}
    
    Este link expira em 24 horas.
    
    Se você não criou uma conta, ignore este email.
    
    © ${new Date().getFullYear()} EM ClinicOS
  `;
    return (0, exports.sendEmail)({
        to: email,
        subject: "✉️ Verifique seu email - EM ClinicOS",
        html,
        text,
    });
};
exports.sendVerificationEmail = sendVerificationEmail;
/**
 * Envia email de reset de senha
 */
const sendPasswordResetEmail = async (email, name, token) => {
    const resetLink = `${env_utils_1.ENV.FRONTEND_URL}/reset-password?token=${token}`;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Redefinição de Senha - EM ClinicOS</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
          <td style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🔐 Redefinição de Senha</h1>
            <p style="color: #e0e0e0; margin: 10px 0 0 0; font-size: 14px;">EM ClinicOS</p>
          </td>
        </tr>
        
        <!-- Content -->
        <tr>
          <td style="padding: 40px 30px;">
            <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Olá, ${name}! 👋</h2>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Recebemos uma solicitação para redefinir a senha da sua conta no <strong>EM ClinicOS</strong>.
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 30px 0;">
              Clique no botão abaixo para criar uma nova senha:
            </p>
            
            <!-- Button -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="text-align: center; padding: 20px 0;">
                  <a href="${resetLink}" 
                     style="display: inline-block; background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(240, 147, 251, 0.4);">
                    🔑 Redefinir Senha
                  </a>
                </td>
              </tr>
            </table>
            
            <p style="color: #999999; font-size: 14px; line-height: 1.6; margin: 30px 0 0 0;">
              Se o botão não funcionar, copie e cole o link abaixo no seu navegador:
            </p>
            <p style="color: #f5576c; font-size: 14px; word-break: break-all; margin: 10px 0 0 0;">
              ${resetLink}
            </p>
            
            <div style="margin-top: 30px; padding: 20px; background-color: #ffebee; border-radius: 10px; border-left: 4px solid #f44336;">
              <p style="color: #666666; font-size: 14px; margin: 0;">
                ⏰ <strong>Atenção:</strong> Este link expira em <strong>1 hora</strong>.
              </p>
            </div>
            
            <div style="margin-top: 20px; padding: 20px; background-color: #e3f2fd; border-radius: 10px; border-left: 4px solid #2196f3;">
              <p style="color: #666666; font-size: 14px; margin: 0;">
                🛡️ <strong>Segurança:</strong> Se você não solicitou a redefinição de senha, ignore este email. Sua senha permanecerá inalterada.
              </p>
            </div>
          </td>
        </tr>
        
        <!-- Footer -->
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0 0 10px 0;">
              Este email foi enviado automaticamente. Por favor, não responda.
            </p>
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} EM ClinicOS. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
    const text = `
    Olá, ${name}!
    
    Recebemos uma solicitação para redefinir sua senha no EM ClinicOS.
    
    Para criar uma nova senha, acesse o link abaixo:
    ${resetLink}
    
    Este link expira em 1 hora.
    
    Se você não solicitou a redefinição, ignore este email.
    
    © ${new Date().getFullYear()} EM ClinicOS
  `;
    return (0, exports.sendEmail)({
        to: email,
        subject: "🔐 Redefinição de Senha - EM ClinicOS",
        html,
        text,
    });
};
exports.sendPasswordResetEmail = sendPasswordResetEmail;
/**
 * Envia email de boas-vindas após verificação
 */
const sendWelcomeEmail = async (email, name) => {
    const loginLink = `${env_utils_1.ENV.FRONTEND_URL}/login`;
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Bem-vindo ao EM ClinicOS</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
          <td style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🎉 Conta Ativada!</h1>
            <p style="color: #e0e0e0; margin: 10px 0 0 0; font-size: 14px;">EM ClinicOS</p>
          </td>
        </tr>
        
        <!-- Content -->
        <tr>
          <td style="padding: 40px 30px;">
            <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Parabéns, ${name}! 🎊</h2>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Sua conta no <strong>EM ClinicOS</strong> foi verificada e ativada com sucesso!
            </p>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Agora você tem acesso completo a todas as funcionalidades do sistema:
            </p>
            
            <ul style="color: #666666; font-size: 16px; line-height: 2; padding-left: 20px;">
              <li>📅 Gerenciamento de agendamentos</li>
              <li>👥 Cadastro de pacientes</li>
              <li>📋 Prontuários eletrônicos</li>
              <li>💊 Prescrições médicas</li>
              <li>💰 Controle financeiro</li>
            </ul>
            
            <!-- Button -->
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="text-align: center; padding: 30px 0;">
                  <a href="${loginLink}" 
                     style="display: inline-block; background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); color: #ffffff; text-decoration: none; padding: 15px 40px; border-radius: 50px; font-size: 16px; font-weight: bold; box-shadow: 0 4px 15px rgba(17, 153, 142, 0.4);">
                    🚀 Acessar Sistema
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
              Precisa de ajuda? Entre em contato com nosso suporte.
            </p>
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} EM ClinicOS. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
    const text = `
    Parabéns, ${name}!
    
    Sua conta no EM ClinicOS foi verificada e ativada com sucesso!
    
    Agora você tem acesso completo a todas as funcionalidades do sistema.
    
    Acesse: ${loginLink}
    
    © ${new Date().getFullYear()} EM ClinicOS
  `;
    return (0, exports.sendEmail)({
        to: email,
        subject: "🎉 Bem-vindo ao EM ClinicOS - Conta Ativada!",
        html,
        text,
    });
};
exports.sendWelcomeEmail = sendWelcomeEmail;
/**
 * Envia notificação de alteração de senha
 */
const sendPasswordChangedEmail = async (email, name) => {
    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Senha Alterada - EM ClinicOS</title>
    </head>
    <body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; margin: 0; padding: 0; background-color: #f4f4f4;">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
          <td style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center;">
            <h1 style="color: #ffffff; margin: 0; font-size: 28px;">🔒 Senha Alterada</h1>
            <p style="color: #e0e0e0; margin: 10px 0 0 0; font-size: 14px;">EM ClinicOS</p>
          </td>
        </tr>
        
        <!-- Content -->
        <tr>
          <td style="padding: 40px 30px;">
            <h2 style="color: #333333; margin: 0 0 20px 0; font-size: 24px;">Olá, ${name}!</h2>
            
            <p style="color: #666666; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
              Informamos que a senha da sua conta no <strong>EM ClinicOS</strong> foi alterada com sucesso.
            </p>
            
            <div style="padding: 20px; background-color: #e8f5e9; border-radius: 10px; border-left: 4px solid #4caf50; margin: 20px 0;">
              <p style="color: #666666; font-size: 14px; margin: 0;">
                ✅ <strong>Data da alteração:</strong> ${new Date().toLocaleString("pt-BR")}
              </p>
            </div>
            
            <div style="padding: 20px; background-color: #fff3e0; border-radius: 10px; border-left: 4px solid #ff9800; margin: 20px 0;">
              <p style="color: #666666; font-size: 14px; margin: 0;">
                ⚠️ <strong>Não foi você?</strong> Se você não realizou esta alteração, entre em contato imediatamente com nosso suporte.
              </p>
            </div>
          </td>
        </tr>
        
        <!-- Footer -->
        <tr>
          <td style="background-color: #f8f9fa; padding: 30px; text-align: center; border-top: 1px solid #e9ecef;">
            <p style="color: #999999; font-size: 12px; margin: 0;">
              © ${new Date().getFullYear()} EM ClinicOS. Todos os direitos reservados.
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
    const text = `
    Olá, ${name}!
    
    Informamos que a senha da sua conta no EM ClinicOS foi alterada com sucesso.
    
    Data da alteração: ${new Date().toLocaleString("pt-BR")}
    
    Se você não realizou esta alteração, entre em contato imediatamente com nosso suporte.
    
    © ${new Date().getFullYear()} EM ClinicOS
  `;
    return (0, exports.sendEmail)({
        to: email,
        subject: "🔒 Sua senha foi alterada - EM ClinicOS",
        html,
        text,
    });
};
exports.sendPasswordChangedEmail = sendPasswordChangedEmail;
exports.default = transporter;
