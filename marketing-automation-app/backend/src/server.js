const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');

const models = [
  require('./models/User'),
  require('./models/Post'),
  require('./models/Campaign'),
  require('./models/SeoProject'),
  require('./models/SeoKeyword'),
  require('./models/SeoReport'),
  require('./models/SocialAccount'),
  require('./models/Activity'),
  require('./models/Notification'),
];

async function bootstrap() {
  try {
    logger.info('Kiểm tra / khởi tạo các sheet (bảng) trong Google Spreadsheet...');
    for (const model of models) {
      await model.ensureSheetExists();
    }
    logger.info('Tất cả các sheet đã sẵn sàng.');
  } catch (err) {
    logger.error(`Không thể khởi tạo Google Sheets: ${err.message}`);
    logger.error('Kiểm tra lại GOOGLE_CLIENT_EMAIL, GOOGLE_PRIVATE_KEY, GOOGLE_SHEET_ID trong file .env');
  }

  app.listen(env.PORT, () => {
    logger.info(`🚀 Marketing Automation API đang chạy tại cổng ${env.PORT} (${env.NODE_ENV})`);
  });
}

bootstrap();
