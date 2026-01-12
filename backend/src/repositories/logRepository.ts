import { DatabaseConnection } from "../db/database.js";
import {
  CREATE_LOGS_TABLE,
  INSERT_LOG,
  SELECT_LOGS,
  COUNT_LOGS,
} from "../queries/queries.js";

export class LogRepository {
  static async init() {
    const db = await DatabaseConnection.getConnection();
    await db.exec(CREATE_LOGS_TABLE);
  }

  static async insertLog(log: {
    timestamp: string;
    source: string;
    severity: string;
    message: string;
    log_hash: string;
  }) {
    const db = await DatabaseConnection.getConnection();

    await db.run(
      INSERT_LOG,
      log.timestamp,
      log.source,
      log.severity,
      log.message,
      log.log_hash
    );
  }

 static async fetchLogs(params: {
  severity?: string;
  from?: string;
  to?: string;
  limit: number;
  offset: number;
})  {
    const db = await DatabaseConnection.getConnection();

    const queryParams: any[] = [];
    if (params.severity) queryParams.push(params.severity);
    if (params.from) queryParams.push(params.from);
    if (params.to) queryParams.push(params.to);

    const totalRow = await db.get(COUNT_LOGS(params), queryParams);
    const logs = await db.all(
      SELECT_LOGS(params),
      [...queryParams, params.limit, params.offset]
    );

    return {
      total: totalRow?.total_count ?? 0,
      logs,
    };
  }
}
