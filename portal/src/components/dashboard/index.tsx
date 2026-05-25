import { Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import styles from './dashboard.module.scss'
import './index.css'

type ActivityRow = {
    time: string
    action: string
    status: string
}

const listCount = (value: any) => Array.isArray(value?.data) ? value.data.length : 0

const formatTime = (value?: string) => {
    if (!value) return '--:--:--'

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '--:--:--'

    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })
}

const getTimestamp = (item: any) => item?.updated_at || item?.created_at || item?.created_timestamp || item?.updated_timestamp

const DashBoard = () => {
    const navigate = useNavigate()
    const { modelLists } = useSelector((state: any) => state.model)
    const { users } = useSelector((state: any) => state.user)
    const { retrievalLists } = useSelector((state: any) => state.retrieval)
    const { apiKeyLists } = useSelector((state: any) => state.apikey)

    const models = Array.isArray(modelLists?.data) ? modelLists.data : []
    const assistants = Array.isArray(users?.data) ? users.data : []
    const retrievals = Array.isArray(retrievalLists?.data) ? retrievalLists.data : []
    const apiKeys = Array.isArray(apiKeyLists?.data) ? apiKeyLists.data : []

    const stats = [
        {
            label: 'AI Models',
            value: listCount(modelLists),
            meta: 'Configured providers',
            action: 'View Details',
            path: '/project/models',
        },
        {
            label: 'Assistants',
            value: listCount(users),
            meta: 'Initialized agents',
            action: 'View Details',
            path: '/project/assistants',
        },
        {
            label: 'Retrieval',
            value: listCount(retrievalLists),
            meta: 'Knowledge sources',
            action: 'View Sources',
            path: '/project/collections',
        },
        {
            label: 'API Keys',
            value: listCount(apiKeyLists),
            meta: 'Active credentials',
            action: 'Manage Keys',
            path: '/project/apikeys',
        },
    ]

    const activityRows: ActivityRow[] = [
        ...models.slice(0, 2).map((item: any) => ({
            time: formatTime(getTimestamp(item)),
            action: `Model connected${item?.name || item?.model_id ? ` (${item.name || item.model_id})` : ''}`,
            status: 'Success (OK)',
        })),
        ...assistants.slice(0, 2).map((item: any) => ({
            time: formatTime(getTimestamp(item)),
            action: `Assistant configured${item?.name ? ` (${item.name})` : ''}`,
            status: 'Success (OK)',
        })),
        ...apiKeys.slice(0, 1).map((item: any) => ({
            time: formatTime(getTimestamp(item)),
            action: `API key available${item?.name ? ` (${item.name})` : ''}`,
            status: 'Success (OK)',
        })),
        ...retrievals.slice(0, 1).map((item: any) => ({
            time: formatTime(getTimestamp(item)),
            action: `Retrieval source indexed${item?.name ? ` (${item.name})` : ''}`,
            status: 'Success (OK)',
        })),
    ].slice(0, 5)

    return (
        <div className={styles.dashboardContent}>
            <div className={styles.dashboard}>
                <div className={styles.pageHeader}>
                    <div>
                        <div className={styles.title}>Dashboard</div>
                        <div className={styles.desc}>Operational overview for RotexAI Agent configuration and access control.</div>
                    </div>
                </div>

                <section className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <div>
                            <div className={styles.sectionLabel}>System Overview</div>
                            <div className={styles['second-title']}>Quick Stats</div>
                        </div>
                    </div>
                    <div className={styles.statGrid}>
                        {stats.map((item) => (
                            <div className={styles.statCard} key={item.label}>
                                <div>
                                    <div className={styles.statLabel}>{item.label}</div>
                                    <div className={styles.statValue}>{item.value}</div>
                                    <div className={styles.desc}>{item.meta}</div>
                                </div>
                                <Button className='cancel-button' onClick={() => navigate(item.path)}>{item.action}</Button>
                            </div>
                        ))}
                    </div>
                </section>

                <section className={styles.panel}>
                    <div className={styles.panelHeader}>
                        <div>
                            <div className={styles.sectionLabel}>Recent Activity Log</div>
                            <div className={styles['second-title']}>Configuration Changes</div>
                        </div>
                        <Button className='cancel-button' onClick={() => navigate('/project/apikeys')}>View History</Button>
                    </div>
                    <div className={styles.activityTable}>
                        <div className={`${styles.tableRow} ${styles.tableHead}`}>
                            <span>Time</span>
                            <span>Action</span>
                            <span>Status</span>
                        </div>
                        {activityRows.length > 0 ? activityRows.map((row, index) => (
                            <div className={styles.tableRow} key={`${row.action}-${index}`}>
                                <span>{row.time}</span>
                                <span>{row.action}</span>
                                <span className={styles.statusOk}>{row.status}</span>
                            </div>
                        )) : (
                            <div className={styles.emptyState}>No recent configuration activity found.</div>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

export default DashBoard;
